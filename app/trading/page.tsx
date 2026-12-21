'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeft,
    Wallet,
    Loader2,
    LogIn,
    ArrowUp,
    ArrowDown,
    X,
    TrendingUp,
    Activity,
    AlertTriangle,
    RefreshCw,
    GraduationCap,
} from 'lucide-react';
import { getToken } from '@/lib/auth';
import { useTheme } from 'next-themes';
import { ThemeToggle } from '@/components/ThemeToggle';
import { createChart, CandlestickSeries, HistogramSeries, UTCTimestamp } from 'lightweight-charts';

// Trading Asuma: simulator edukasi, satu aset ASUMA (AsumaBot). Semua angka
// di halaman ini datang dari server (init WebSocket, price_tick harga acuan,
// order_book_update, new_trade, endpoint candle + price-engine).
// Nggak ada harga contoh, candle karangan, atau order book palsu: harga besar
// adalah harga acuan mesin, candle tetap cuma dari transaksi nyata, dan kalau
// belum ada transaksi tampilannya kosong apa adanya.

interface Asset {
    id: string;
    name: string;
    symbol: string;
    price: number; // harga trade terakhir; 0 = belum pernah ada transaksi
    referencePrice: number; // harga acuan mesin; 0 = belum termuat dari server
    change: number; // persen 24 jam dari server
    hasChange24h?: boolean;
    high24h: number;
    low24h: number;
    volume24h: number;
}

interface PortfolioAsset {
    id: string;
    symbol: string;
    amount: number;
    buyPrice: number;
}

interface OpenOrder {
    id: string;
    assetId: string;
    symbol: string;
    side: 'buy' | 'sell';
    type: 'limit' | 'market';
    price: number;
    amount: number; // sisa yang masih terbuka
    filledAmount: number;
    time: string;
}

interface TradeHistory {
    id: string;
    assetId: string;
    price: number;
    amount: number;
    time: string;
    side: 'buy' | 'sell';
}

interface DepthLevel {
    price: number;
    amount: number;
}

interface Depth {
    bids: DepthLevel[];
    asks: DepthLevel[];
    lastPrice: number;
    volume24h: number;
}

interface Candle {
    time: UTCTimestamp;
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
}

const TIMEFRAMES = ['1m', '5m', '15m', '1H', '4H', '1D'];
const API_BASE = 'https://api.asuma.my.id';
const ASUMA_ID = 'asuma';
const displayFont = 'font-[family-name:var(--font-archivo)]';
const monoFont = 'font-[family-name:var(--font-jetbrains)]';

// Saldo tampil bulat tanpa desimal: 856,485 (desimal koma) gampang
// kebaca jadi 856 ribu. Yang ditampilkan saldo bebas yang bisa dipakai.
function formatRupiah(value: number): string {
    return Math.floor(value).toLocaleString('id-ID');
}

// nextTopupAt dari server bisa epoch ms, epoch detik, atau string ISO.
// Balikin epoch ms, atau null kalau nggak kebaca.
function parseTimestampMs(value: any): number | null {
    if (value === undefined || value === null || value === '') return null;
    const n = Number(value);
    if (Number.isFinite(n) && n > 0) return n < 1e12 ? n * 1000 : n;
    const parsed = Date.parse(String(value));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatRemaining(ms: number): string {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) return `${hours} jam ${minutes} mnt`;
    if (minutes > 0) return `${minutes} mnt ${seconds} dtk`;
    return `${seconds} dtk`;
}

function waitingAsuma(): Asset {
    return {
        id: ASUMA_ID,
        name: 'AsumaBot',
        symbol: 'ASUMA',
        price: 0,
        referencePrice: 0,
        change: 0,
        high24h: 0,
        low24h: 0,
        volume24h: 0,
    };
}

function firstPositive(...values: any[]): number {
    for (const v of values) {
        const n = Number(v);
        if (Number.isFinite(n) && n > 0) return n;
    }
    return 0;
}

function firstFinite(...values: any[]): number | null {
    for (const v of values) {
        if (v === undefined || v === null || v === '') continue;
        const n = Number(v);
        if (Number.isFinite(n)) return n;
    }
    return null;
}

// Bentuk init backend masih bergerak: referencePrice bisa nempel di aset,
// di payload init, di marketData, atau di depth. Cek semuanya, jangan nebak
// angka kalau memang belum dikirim.
function pickReferencePrice(rawAsset: any, payload: any, marketData: any): number {
    return firstPositive(
        rawAsset?.referencePrice,
        rawAsset?.reference_price,
        rawAsset?.refPrice,
        marketData?.referencePrice,
        marketData?.depth?.referencePrice,
        payload?.referencePrice,
        payload?.priceEngine?.referencePrice,
        payload?.priceEngine?.price,
        payload?.marketData?.[ASUMA_ID]?.referencePrice,
    );
}

function pickLastPrice(rawAsset: any, marketData: any): number {
    return firstPositive(
        rawAsset?.lastPrice,
        rawAsset?.last_price,
        rawAsset?.price,
        marketData?.lastPrice,
        marketData?.depth?.lastPrice,
    );
}

function normalizeAsuma(rawAsset: any, payload: any, marketData: any): Asset {
    const base = waitingAsuma();
    const change24h = firstFinite(
        rawAsset?.change24h,
        rawAsset?.changePct24h,
        rawAsset?.changePercent24h,
        rawAsset?.change,
        payload?.change24h,
    );
    return {
        ...base,
        name: typeof rawAsset?.name === 'string' && rawAsset.name ? rawAsset.name : base.name,
        price: pickLastPrice(rawAsset, marketData),
        referencePrice: pickReferencePrice(rawAsset, payload, marketData),
        change: change24h ?? 0,
        hasChange24h: change24h !== null,
        high24h: firstPositive(rawAsset?.high24h, marketData?.high24h),
        low24h: firstPositive(rawAsset?.low24h, marketData?.low24h),
        volume24h: firstPositive(rawAsset?.volume24h, marketData?.volume24h, marketData?.depth?.volume24h),
    };
}

// Buat nampilin field price-engine apa adanya tanpa nebak bentuk finalnya.
function primitiveEntries(obj: any, limit = 14): [string, string][] {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return [];
    const out: [string, string][] = [];
    for (const [key, value] of Object.entries(obj)) {
        if (value === null || value === undefined) continue;
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            out.push([key, String(value)]);
        }
        if (out.length >= limit) break;
    }
    return out;
}

function toCandle(h: any): Candle | null {
    const rawTime = Number(h?.time ?? h?.timestamp);
    if (!rawTime) return null;
    const time = (rawTime > 1e12 ? Math.floor(rawTime / 1000) : rawTime) as UTCTimestamp;
    const open = Number(h.open ?? h.value ?? 0);
    const close = Number(h.close ?? h.value ?? 0);
    if (!(open > 0) || !(close > 0)) return null;
    return {
        time,
        open,
        high: Number(h.high ?? Math.max(open, close)),
        low: Number(h.low ?? Math.min(open, close)),
        close,
        volume: Number(h.volume ?? 0),
    };
}

function dedupeCandles(list: Candle[]): Candle[] {
    const byTime = new Map<number, Candle>();
    for (const c of list) byTime.set(c.time as number, c);
    return [...byTime.values()].sort((a, b) => (a.time as number) - (b.time as number));
}

export default function TradingPage() {
    const router = useRouter();
    const { resolvedTheme } = useTheme();
    const [isGuest, setIsGuest] = useState(false);
    const [priceEngine, setPriceEngine] = useState<any>(null);
    const [priceEngineFailed, setPriceEngineFailed] = useState(false);
    const [portfolio, setPortfolio] = useState<PortfolioAsset[]>([]);
    const [balance, setBalance] = useState<number | null>(null);
    const [topupLoading, setTopupLoading] = useState(false);
    const [nextTopupAt, setNextTopupAt] = useState<number | null>(null);
    const [nowMs, setNowMs] = useState(() => Date.now());
    const [loading, setLoading] = useState(true);
    const [connected, setConnected] = useState(false);
    const [everConnected, setEverConnected] = useState(false);
    const [chartEpoch, setChartEpoch] = useState(0);
    const [hasCandles, setHasCandles] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    const [selectedAsset, setSelectedAsset] = useState<Asset>(waitingAsuma);
    const [tradeAmount, setTradeAmount] = useState('');
    const [isBuying, setIsBuying] = useState(true);
    const [isTrading, setIsTrading] = useState(false);
    const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
    const [limitPrice, setLimitPrice] = useState('');
    const [timeframe, setTimeframe] = useState('1m');
    const [activeTab, setActiveTab] = useState<'open' | 'history'>('open');

    const [priceDirection, setPriceDirection] = useState<'up' | 'down' | 'neutral'>('neutral');
    const [openOrders, setOpenOrders] = useState<OpenOrder[]>([]);
    const [cancellingIds, setCancellingIds] = useState<Set<string>>(new Set());
    const [lastTrades, setLastTrades] = useState<TradeHistory[]>([]);
    const [depths, setDepths] = useState<Record<string, Depth>>({});

    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<any>(null);
    const candleSeriesRef = useRef<any>(null);
    const volumeSeriesRef = useRef<any>(null);
    const selectedAssetRef = useRef<Asset | null>(null);
    const candlesByAssetRef = useRef<Record<string, Candle[]>>({});
    const reconnectAttemptRef = useRef(0);
    const handshakeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const initTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const connectRef = useRef<(() => void) | null>(null);
    const tradeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const cancelTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const priceLineRef = useRef<any>(null);
    const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const referencePriceRef = useRef(0);
    const limitInitRef = useRef(false);
    const timeframeRef = useRef(timeframe);
    timeframeRef.current = timeframe;

    const showMessage = useCallback((text: string, type: 'success' | 'error', duration = 5000) => {
        if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
        setMessage({ text, type });
        messageTimerRef.current = setTimeout(() => {
            setMessage(null);
            messageTimerRef.current = null;
        }, duration);
    }, []);

    // Hitung mundur cooldown topup, cuma jalan selama masih cooldown.
    useEffect(() => {
        if (!nextTopupAt || nextTopupAt <= Date.now()) return;
        setNowMs(Date.now());
        const timer = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [nextTopupAt]);

    const topupCooldownMs = nextTopupAt ? nextTopupAt - nowMs : 0;
    const topupOnCooldown = topupCooldownMs > 0;

    // Isi saldo mainan: server yang menentukan nominal (+100.000) dan
    // cooldown 1 jam. Saldo di UI cuma diperbarui dari respons server,
    // nggak ditambah sendiri di klien.
    const handleTopup = useCallback(async () => {
        if (topupLoading) return;
        let token: string | null = null;
        try {
            token = getToken();
        } catch {
            token = null;
        }
        if (!token) {
            showMessage('Login dulu buat isi saldo mainan.', 'error');
            return;
        }
        setTopupLoading(true);
        try {
            const res = await fetch(`${API_BASE}/api/trading/topup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({}),
            });
            const json = await res.json().catch(() => null);
            const payload = json?.data ?? json;
            const nextAt = parseTimestampMs(payload?.nextTopupAt ?? json?.nextTopupAt);
            if (nextAt) setNextTopupAt(nextAt);
            if (res.ok && json?.success !== false && payload?.success !== false) {
                const newBalance = Number(payload?.balance ?? json?.balance);
                if (Number.isFinite(newBalance)) setBalance(newBalance);
                showMessage(
                    payload?.message || json?.message || 'Saldo mainan nambah Rp 100.000. Selamat latihan.',
                    'success'
                );
            } else {
                showMessage(
                    payload?.message || json?.message || payload?.error || json?.error ||
                        'Isi saldo mainan gagal. Coba lagi nanti ya.',
                    'error'
                );
            }
        } catch {
            showMessage('Isi saldo mainan gagal, koneksi ke server bermasalah. Coba lagi nanti ya.', 'error');
        } finally {
            setTopupLoading(false);
        }
    }, [topupLoading, showMessage]);

    const clearTradeTimeout = () => {
        if (tradeTimeoutRef.current) {
            clearTimeout(tradeTimeoutRef.current);
            tradeTimeoutRef.current = null;
        }
    };

    useEffect(() => {
        selectedAssetRef.current = selectedAsset;
    }, [selectedAsset]);

    useEffect(() => {
        return () => {
            if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
            if (tradeTimeoutRef.current) clearTimeout(tradeTimeoutRef.current);
            if (cancelTimeoutRef.current) clearTimeout(cancelTimeoutRef.current);
            if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        };
    }, []);

    // Harga acuan live (price_tick / init / depth). Flash hijau-merah sesaat
    // cuma buat gerakan harga acuan, bukan buat trade terakhir.
    const applyReferencePrice = useCallback(
        (price: number, opts?: { flash?: boolean; changePct?: number | null }) => {
            if (!(price > 0)) return;
            const prev = referencePriceRef.current;
            referencePriceRef.current = price;
            if (opts?.flash && prev > 0 && price !== prev) {
                setPriceDirection(price > prev ? 'up' : 'down');
                if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
                flashTimerRef.current = setTimeout(() => {
                    flashTimerRef.current = null;
                    setPriceDirection('neutral');
                }, 900);
            }
            setSelectedAsset((asset) => ({
                ...asset,
                referencePrice: price,
                ...(opts?.changePct !== undefined && opts.changePct !== null
                    ? { change: opts.changePct, hasChange24h: true }
                    : {}),
            }));
        },
        []
    );

    // Harga limit awal mengikuti harga acuan yang nyata (fallback trade
    // terakhir); kalau belum ada harga, kosongkan biar user isi sendiri,
    // jangan diisi angka karangan. Sekali terisi / diubah user, jangan ditimpa.
    useEffect(() => {
        if (limitInitRef.current || limitPrice !== '') return;
        const p = selectedAsset.referencePrice > 0 ? selectedAsset.referencePrice : selectedAsset.price;
        if (p > 0) {
            limitInitRef.current = true;
            setLimitPrice(String(Math.round(p * 100) / 100));
        }
    }, [selectedAsset, limitPrice]);

    // Benih + parameter mesin harga, publik. Gagal fetch bukan alasan
    // menyembunyikan rumusnya; bagian itu tetap tampil dengan catatan.
    useEffect(() => {
        let cancelled = false;
        fetch(`${API_BASE}/api/trading/asuma/price-engine`)
            .then((r) => {
                if (!r.ok) throw new Error(`price-engine ${r.status}`);
                return r.json();
            })
            .then((json) => {
                if (cancelled) return;
                const payload = json?.data ?? json;
                if (payload && typeof payload === 'object') {
                    setPriceEngine(payload);
                    setPriceEngineFailed(false);
                } else {
                    setPriceEngineFailed(true);
                }
            })
            .catch(() => {
                if (!cancelled) setPriceEngineFailed(true);
            });
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        let cancelled = false;
        const token = (() => {
            try {
                return getToken();
            } catch {
                return null;
            }
        })();
        setIsGuest(!token);

        function scheduleReconnect() {
            if (cancelled) return;
            const delay = Math.min(3000 * 2 ** reconnectAttemptRef.current, 30000);
            reconnectAttemptRef.current += 1;
            if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
            reconnectTimeout.current = setTimeout(() => {
                if (!cancelled) connectWebSocket();
            }, delay);
        }

        function connectWebSocket() {
            if (cancelled) return;
            if (reconnectTimeout.current) {
                clearTimeout(reconnectTimeout.current);
                reconnectTimeout.current = null;
            }
            if (handshakeTimeoutRef.current) clearTimeout(handshakeTimeoutRef.current);
            if (initTimeoutRef.current) clearTimeout(initTimeoutRef.current);

            const oldWs = wsRef.current;
            if (oldWs && (oldWs.readyState === WebSocket.CONNECTING || oldWs.readyState === WebSocket.OPEN)) {
                oldWs.onopen = null;
                oldWs.onmessage = null;
                oldWs.onclose = null;
                oldWs.onerror = null;
                try { oldWs.close(); } catch { /* abaikan */ }
            }
            wsRef.current = null;

            let ws: WebSocket;
            try {
                ws = new WebSocket(token ? `wss://api.asuma.my.id?token=${token}` : 'wss://api.asuma.my.id');
            } catch (err) {
                console.error('WebSocket connection error:', err);
                setLoading(false);
                scheduleReconnect();
                return;
            }
            wsRef.current = ws;

            let opened = false;
            let initReceived = false;
            let failureHandled = false;

            const handleFailure = () => {
                if (failureHandled) return;
                failureHandled = true;
                if (handshakeTimeoutRef.current) clearTimeout(handshakeTimeoutRef.current);
                if (initTimeoutRef.current) clearTimeout(initTimeoutRef.current);
                if (wsRef.current === ws) wsRef.current = null;
                setConnected(false);
                setLoading(false);
                if (cancelled) return;
                if (tradeTimeoutRef.current) {
                    clearTradeTimeout();
                    setIsTrading(false);
                    showMessage('Koneksi terputus, order belum tentu terkirim. Cek order terbuka dulu sebelum coba lagi.', 'error', 6000);
                }
                setCancellingIds(new Set());
                scheduleReconnect();
            };

            const abortSocket = () => {
                ws.onopen = null;
                ws.onmessage = null;
                ws.onclose = null;
                ws.onerror = null;
                try { ws.close(); } catch { /* abaikan */ }
                handleFailure();
            };

            handshakeTimeoutRef.current = setTimeout(() => {
                if (!opened) abortSocket();
            }, 6000);

            ws.onopen = () => {
                opened = true;
                if (handshakeTimeoutRef.current) clearTimeout(handshakeTimeoutRef.current);
                initTimeoutRef.current = setTimeout(() => {
                    if (!initReceived) abortSocket();
                }, 10000);
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);

                    if (data.type === 'init') {
                        initReceived = true;
                        if (initTimeoutRef.current) clearTimeout(initTimeoutRef.current);
                        if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
                        reconnectAttemptRef.current = 0;
                        setConnected(true);
                        setEverConnected(true);
                        setIsGuest(!data.authenticated);
                        // Satu aset aktif: ASUMA. Aset lama dari init (kalau
                        // server masih mengirim) nggak ditampilkan. Kalau
                        // ASUMA belum ada di init, tampilan jujur menunggu
                        // data, bukan angka karangan.
                        const rawAssets: any[] = Array.isArray(data.assets) ? data.assets : [];
                        const rawAsuma =
                            rawAssets.find((a) => a?.id === ASUMA_ID) ||
                            rawAssets.find((a) => String(a?.symbol || '').toUpperCase() === 'ASUMA') ||
                            null;
                        const md = data.marketData?.[ASUMA_ID] ?? (rawAsuma ? data.marketData?.[rawAsuma.id] : undefined);
                        const normalized = normalizeAsuma(rawAsuma, data, md);
                        // price_tick bisa datang duluan sebelum init; jangan
                        // ditimpa placeholder kosong.
                        if (!(normalized.referencePrice > 0) && referencePriceRef.current > 0) {
                            normalized.referencePrice = referencePriceRef.current;
                        }
                        if (!(normalized.price > 0) && (selectedAssetRef.current?.price || 0) > 0) {
                            normalized.price = selectedAssetRef.current!.price;
                        }
                        referencePriceRef.current = normalized.referencePrice;
                        setSelectedAsset(normalized);
                        setBalance(data.authenticated ? Number(data.balance ?? 0) : null);
                        const initNextTopupAt = parseTimestampMs(
                            data.nextTopupAt ?? data.topup?.nextTopupAt ?? data.topUp?.nextTopupAt
                        );
                        if (data.authenticated && initNextTopupAt) setNextTopupAt(initNextTopupAt);
                        setPortfolio(Array.isArray(data.portfolio) ? data.portfolio : []);
                        setLoading(false);

                        setDepths(md?.depth ? { [ASUMA_ID]: md.depth } : {});
                        const history = Array.isArray(md?.history) ? md.history : [];
                        const asumaCandles = dedupeCandles(
                            history.map(toCandle).filter(Boolean) as Candle[]
                        );
                        candlesByAssetRef.current = { [ASUMA_ID]: asumaCandles };
                        setHasCandles(asumaCandles.length > 0);

                        if (Array.isArray(data.openOrders)) {
                            setOpenOrders(data.openOrders
                                .filter((o: any) => o.assetId === ASUMA_ID)
                                .map((o: any) => ({
                                    id: String(o.id),
                                    assetId: o.assetId,
                                    symbol: 'ASUMA',
                                    side: o.side,
                                    type: o.type || 'limit',
                                    price: Number(o.price || 0),
                                    amount: Number(o.amount || 0),
                                    filledAmount: Number(o.filledAmount || 0),
                                    time: o.createdAt ? new Date(o.createdAt).toLocaleTimeString('id-ID') : '',
                                })));
                        }
                        setChartEpoch((e) => e + 1);
                        return;
                    }

                    // Harga acuan live tiap 5 detik. Boleh datang sebelum
                    // init selesai; tetap dipakai, init nggak menimpanya
                    // dengan tampilan kosong.
                    if (data.type === 'price_tick' && (!data.assetId || data.assetId === ASUMA_ID)) {
                        const price = Number(data.price);
                        if (price > 0) {
                            applyReferencePrice(price, {
                                flash: true,
                                changePct: firstFinite(data.changePct, data.change24h, data.change),
                            });
                        }
                        return;
                    }

                    if (!initReceived) return;

                    if (data.type === 'order_book_update' && data.assetId === ASUMA_ID && data.depth) {
                        setDepths({ [ASUMA_ID]: data.depth });
                        const refFromDepth = firstPositive(data.depth.referencePrice, data.referencePrice);
                        if (refFromDepth > 0) applyReferencePrice(refFromDepth, { flash: true });
                        const newLastPrice = Number(data.depth.lastPrice || 0);
                        setSelectedAsset((asset) => ({
                            ...asset,
                            ...(newLastPrice > 0
                                ? {
                                    price: newLastPrice,
                                    high24h: Math.max(asset.high24h || newLastPrice, newLastPrice),
                                    low24h: asset.low24h > 0 ? Math.min(asset.low24h, newLastPrice) : newLastPrice,
                                }
                                : {}),
                            volume24h: Number(data.depth.volume24h ?? asset.volume24h),
                        }));
                        return;
                    }

                    if (data.type === 'new_trade' && data.assetId === ASUMA_ID && Array.isArray(data.trades) && data.trades.length > 0) {
                        const newTrades: TradeHistory[] = data.trades.map((t: any) => ({
                            id: String(t.id ?? `${data.assetId}-${t.timestamp}-${t.price}-${t.amount}`),
                            assetId: data.assetId,
                            price: Number(t.price),
                            amount: Number(t.amount),
                            time: new Date(t.timestamp || Date.now()).toLocaleTimeString('id-ID'),
                            side: t.takerSide === 'sell' ? 'sell' : 'buy',
                        }));
                        setLastTrades((prev) => [...newTrades, ...prev].slice(0, 30));

                        // Candle diperbarui hanya dari transaksi nyata ini.
                        if (data.assetId && timeframeRef.current === '1m') {
                            const list = [...(candlesByAssetRef.current[data.assetId] || [])];
                            for (const t of data.trades) {
                                const ts = Math.floor((Number(t.timestamp) || Date.now()) / 1000);
                                const bucket = (ts - (ts % 60)) as UTCTimestamp;
                                const price = Number(t.price);
                                const last = list[list.length - 1];
                                if (last && (last.time as number) === (bucket as number)) {
                                    list[list.length - 1] = {
                                        ...last,
                                        high: Math.max(last.high, price),
                                        low: Math.min(last.low, price),
                                        close: price,
                                        volume: (last.volume || 0) + Number(t.amount || 0),
                                    };
                                } else if (!last || (bucket as number) > (last.time as number)) {
                                    list.push({ time: bucket, open: price, high: price, low: price, close: price, volume: Number(t.amount || 0) });
                                }
                            }
                            candlesByAssetRef.current[data.assetId] = list.slice(-200);
                            if (selectedAssetRef.current?.id === data.assetId) {
                                setHasCandles(list.length > 0);
                                setChartEpoch((e) => e + 1);
                            }
                        }

                        const lastTrade = data.trades[data.trades.length - 1];
                        if (lastTrade) {
                            const price = Number(lastTrade.price);
                            if (price > 0) {
                                // Trade terakhir terpisah dari harga acuan:
                                // harga besar nggak ikut loncat ke sini.
                                setSelectedAsset((asset) => ({ ...asset, price }));
                            }
                        }
                        return;
                    }

                    // Hasil order hanya dipercaya dari konfirmasi server ini.
                    if (data.type === 'trade_executed') {
                        clearTradeTimeout();
                        setIsTrading(false);
                        if (data.portfolio) setPortfolio(data.portfolio);
                        if (data.balance !== undefined) setBalance(Number(data.balance));
                        const order = data.order;
                        const filled = Number(order?.filledAmount ?? data.trade?.amount ?? 0);
                        const total = Number(order?.amount ?? filled);
                        const sideLabel = (order?.side ?? data.trade?.takerSide) === 'buy' ? 'beli' : 'jual';
                        if (order && (!order.assetId || order.assetId === ASUMA_ID) && total > 0 && filled < total) {
                            setOpenOrders((prev) => {
                                const rest: OpenOrder = {
                                    id: String(order.id),
                                    assetId: order.assetId,
                                    symbol: 'ASUMA',
                                    side: order.side,
                                    type: order.type || 'limit',
                                    price: Number(order.price || 0),
                                    amount: Math.max(0, total - filled),
                                    filledAmount: filled,
                                    time: order.createdAt ? new Date(order.createdAt).toLocaleTimeString('id-ID') : '',
                                };
                                return [rest, ...prev.filter((o) => o.id !== rest.id)];
                            });
                            showMessage(`Order ${sideLabel} terisi sebagian (${filled} dari ${total}). Sisanya masih terbuka.`, 'success', 6000);
                        } else {
                            if (order?.id) setOpenOrders((prev) => prev.filter((o) => o.id !== String(order.id)));
                            showMessage(`Order ${sideLabel} terisi penuh.`, 'success');
                        }
                        return;
                    }

                    if (data.type === 'order_placed') {
                        clearTradeTimeout();
                        setIsTrading(false);
                        if (data.portfolio) setPortfolio(data.portfolio);
                        if (data.balance !== undefined) setBalance(Number(data.balance));
                        if (data.order && (!data.order.assetId || data.order.assetId === ASUMA_ID)) {
                            const o = data.order;
                            const filled = Number(o.filledAmount || 0);
                            const total = Number(o.amount || 0);
                            const rest: OpenOrder = {
                                id: String(o.id),
                                assetId: o.assetId,
                                symbol: 'ASUMA',
                                side: o.side,
                                type: o.type || 'limit',
                                price: Number(o.price || 0),
                                amount: Math.max(0, total - filled),
                                filledAmount: filled,
                                time: o.createdAt ? new Date(o.createdAt).toLocaleTimeString('id-ID') : '',
                            };
                            setOpenOrders((prev) => [rest, ...prev.filter((x) => x.id !== rest.id)]);
                            showMessage(
                                filled > 0
                                    ? `Order terisi sebagian (${filled} dari ${total}), sisanya menunggu di order book.`
                                    : 'Order masuk order book, menunggu lawan transaksi.',
                                'success',
                                6000
                            );
                        }
                        return;
                    }

                    if (data.type === 'order_cancelled') {
                        if (cancelTimeoutRef.current) {
                            clearTimeout(cancelTimeoutRef.current);
                            cancelTimeoutRef.current = null;
                        }
                        if (data.portfolio) setPortfolio(data.portfolio);
                        if (data.balance !== undefined) setBalance(Number(data.balance));
                        const id = String(data.orderId ?? '');
                        setOpenOrders((prev) => prev.filter((o) => o.id !== id));
                        setCancellingIds((prev) => {
                            const next = new Set(prev);
                            next.delete(id);
                            return next;
                        });
                        showMessage('Order dibatalkan, dana/aset yang ditahan sudah kembali.', 'success');
                        return;
                    }

                    if (data.type === 'trade_error') {
                        clearTradeTimeout();
                        setIsTrading(false);
                        setCancellingIds(new Set());
                        showMessage(data.error || 'Order ditolak server.', 'error', 6000);
                        return;
                    }
                } catch (err) {
                    console.error('Parse error:', err);
                }
            };

            ws.onclose = () => handleFailure();
            ws.onerror = () => {
                try { ws.close(); } catch { handleFailure(); }
            };
        }

        connectRef.current = connectWebSocket;
        connectWebSocket();

        return () => {
            cancelled = true;
            if (connectRef.current === connectWebSocket) connectRef.current = null;
            if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
            if (handshakeTimeoutRef.current) clearTimeout(handshakeTimeoutRef.current);
            if (initTimeoutRef.current) clearTimeout(initTimeoutRef.current);
            if (wsRef.current) {
                wsRef.current.onopen = null;
                wsRef.current.onmessage = null;
                wsRef.current.onclose = null;
                wsRef.current.onerror = null;
                try { wsRef.current.close(); } catch { /* abaikan */ }
                wsRef.current = null;
            }
        };
    }, [showMessage, applyReferencePrice]);

    // Ganti timeframe: ambil candle nyata dari API. Kosong ya kosong.
    useEffect(() => {
        if (!selectedAsset || timeframe === '1m') return;
        let cancelled = false;
        fetch(`${API_BASE}/api/candles/${selectedAsset.id}?interval=${timeframe}&limit=200`)
            .then((r) => r.json())
            .then((json) => {
                if (cancelled) return;
                const rows = Array.isArray(json?.data) ? json.data : [];
                const candles = dedupeCandles(rows.map(toCandle).filter(Boolean) as Candle[]);
                candlesByAssetRef.current[selectedAsset.id] = candles;
                setHasCandles(candles.length > 0);
                setChartEpoch((e) => e + 1);
            })
            .catch(() => {
                if (cancelled) return;
                candlesByAssetRef.current[selectedAsset.id] = [];
                setHasCandles(false);
                setChartEpoch((e) => e + 1);
            });
        return () => { cancelled = true; };
    }, [selectedAsset.id, timeframe]);

    // Chart hanya menggambar candle nyata; tanpa data, area chart kosong dan
    // overlay "Belum ada transaksi" yang bicara.
    useEffect(() => {
        if (!chartContainerRef.current) return;

        if (chartRef.current) {
            try { chartRef.current.remove(); } catch { /* abaikan */ }
            chartRef.current = null;
            candleSeriesRef.current = null;
            volumeSeriesRef.current = null;
            priceLineRef.current = null;
        }

        const chart = createChart(chartContainerRef.current, {
            width: chartContainerRef.current.clientWidth,
            height: 400,
            layout: {
                background: { color: resolvedTheme === 'light' ? '#FFFFFF' : '#08090A' },
                textColor: resolvedTheme === 'light' ? '#5C6169' : '#8A8F98',
            },
            grid: {
                vertLines: { color: resolvedTheme === 'light' ? '#DDDFE3' : '#25272A' },
                horzLines: { color: resolvedTheme === 'light' ? '#DDDFE3' : '#25272A' },
            },
            crosshair: { mode: 1 },
            rightPriceScale: { borderColor: resolvedTheme === 'light' ? '#DDDFE3' : '#25272A' },
            timeScale: { borderColor: resolvedTheme === 'light' ? '#DDDFE3' : '#25272A', timeVisible: true, secondsVisible: false },
        });
        chartRef.current = chart;

        const candleSeries = chart.addSeries(CandlestickSeries, {
            upColor: '#0ecb81',
            downColor: '#f6465d',
            borderUpColor: '#0ecb81',
            borderDownColor: '#f6465d',
            wickUpColor: '#0ecb81',
            wickDownColor: '#f6465d',
        });
        candleSeriesRef.current = candleSeries;

        const volumeSeries = chart.addSeries(HistogramSeries, {
            priceFormat: { type: 'volume' },
            priceScaleId: 'volume',
        });
        chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
        volumeSeriesRef.current = volumeSeries;

        const candles = selectedAsset ? candlesByAssetRef.current[selectedAsset.id] || [] : [];
        if (candles.length > 0) {
            try {
                candleSeries.setData(candles);
                volumeSeries.setData(candles.map((c) => ({
                    time: c.time,
                    value: c.volume || 0,
                    color: c.close >= c.open ? 'rgba(14, 203, 129, 0.5)' : 'rgba(246, 70, 93, 0.5)',
                })));
                chart.timeScale().fitContent();
            } catch (err) {
                console.error('Set candle data error:', err);
            }
        }

        // Overlay harga acuan: garis biru putus-putus. Candle-nya sendiri
        // tetap cuma dari trade nyata; garis ini bukan data transaksi.
        if (referencePriceRef.current > 0) {
            try {
                priceLineRef.current = candleSeries.createPriceLine({
                    price: referencePriceRef.current,
                    color: '#2563EB',
                    lineWidth: 1,
                    lineStyle: 2,
                    axisLabelVisible: true,
                    title: 'Harga acuan',
                });
            } catch { /* chip overlay di JSX tetap menampilkan angkanya */ }
        }

        const handleResize = () => {
            if (chartContainerRef.current && chartRef.current) {
                try {
                    chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
                } catch { /* abaikan */ }
            }
        };
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            if (chartRef.current) {
                try { chartRef.current.remove(); } catch { /* abaikan */ }
                chartRef.current = null;
                candleSeriesRef.current = null;
                volumeSeriesRef.current = null;
                priceLineRef.current = null;
            }
        };
    }, [selectedAsset.id, timeframe, resolvedTheme, chartEpoch]);

    // Geser garis harga acuan tiap tick, tanpa menggambar ulang chart.
    useEffect(() => {
        const price = selectedAsset.referencePrice;
        if (!(price > 0) || !candleSeriesRef.current) return;
        try {
            if (priceLineRef.current) {
                priceLineRef.current.applyOptions({ price });
            } else {
                priceLineRef.current = candleSeriesRef.current.createPriceLine({
                    price,
                    color: '#2563EB',
                    lineWidth: 1,
                    lineStyle: 2,
                    axisLabelVisible: true,
                    title: 'Harga acuan',
                });
            }
        } catch { /* chip overlay tetap menampilkan angkanya */ }
    }, [selectedAsset.referencePrice, chartEpoch]);

    const handleManualReconnect = () => {
        reconnectAttemptRef.current = 0;
        if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
        connectRef.current?.();
    };

    const holding = portfolio.find((p) => p.id === ASUMA_ID)?.amount || 0;

    const depth = depths[ASUMA_ID];
    const bestAsk = Math.min(...(depth?.asks || []).map((a) => a.price).filter((x) => x > 0), Infinity);
    const bestBid = Math.max(...(depth?.bids || []).map((b) => b.price).filter((x) => x > 0), 0);
    // Lawan nyata di order book buat order market; kalau buku kosong,
    // likuiditas sistem mengikuti harga acuan, jadi itu acuannya.
    const counterpartyPrice = isBuying
        ? (Number.isFinite(bestAsk) ? bestAsk : 0)
        : bestBid;
    const marketReferencePrice = counterpartyPrice > 0
        ? counterpartyPrice
        : selectedAsset.referencePrice > 0
            ? selectedAsset.referencePrice
            : selectedAsset.price;
    const estimatePrice = orderType === 'limit'
        ? parseFloat(limitPrice) || 0
        : marketReferencePrice;
    const amountNum = parseFloat(tradeAmount) || 0;
    // Dana yang sedang ditahan order beli terbuka (sisa x harga + fee).
    // Saldo bebas di atas sudah dikurangi ini oleh server.
    const heldInOrders = openOrders
        .filter((o) => o.side === 'buy')
        .reduce((sum, o) => sum + o.amount * o.price * 1.001, 0);
    const estimatedTotal = amountNum * estimatePrice;
    const fee = estimatedTotal * 0.001;
    const buyNeeded = estimatedTotal + fee;

    const validationError = useMemo<string | null>(() => {
        if (tradeAmount !== '' && !(amountNum > 0)) return 'Jumlah harus lebih dari 0.';
        if (orderType === 'limit' && limitPrice !== '' && !(parseFloat(limitPrice) > 0)) return 'Harga limit harus lebih dari 0.';
        if (amountNum > 0 && !isBuying && amountNum > holding) {
            return `Aset nggak cukup. Kamu punya ${holding} ASUMA, mau jual ${amountNum}.`;
        }
        if (amountNum > 0 && estimatePrice > 0 && isBuying && balance !== null && buyNeeded > balance) {
            return `Saldo nggak cukup. Butuh sekitar Rp ${Math.ceil(buyNeeded).toLocaleString('id-ID')} termasuk fee, saldo bebas kamu Rp ${formatRupiah(balance)}.`;
        }
        // Market nggak diblokir cuma karena belum pernah ada trade
        // (lastPrice 0): yang penting ada lawan di order book atau harga
        // acuan buat likuiditas sistem. Dua-duanya kosong baru ditahan.
        if (amountNum > 0 && orderType === 'market' && !(marketReferencePrice > 0)) {
            return 'Belum ada lawan di order book dan harga acuan belum termuat, order market belum bisa jalan. Pakai order limit dulu ya.';
        }
        return null;
    }, [tradeAmount, amountNum, orderType, limitPrice, estimatePrice, isBuying, balance, buyNeeded, holding, marketReferencePrice]);

    const handlePercentClick = (pct: number) => {
        if (isBuying) {
            if (balance === null || !(estimatePrice > 0)) {
                showMessage('Harga acuan belum ada, isi harga limit dulu ya.', 'error');
                return;
            }
            // Sisakan ruang buat fee 0,1% biar 100% nggak langsung ditolak.
            const maxAmount = balance / (estimatePrice * 1.001);
            setTradeAmount(String(Math.floor(maxAmount * (pct / 100) * 1e6) / 1e6));
        } else {
            setTradeAmount(String(Math.floor(holding * (pct / 100) * 1e6) / 1e6));
        }
    };

    const handleTrade = () => {
        if (isGuest) {
            showMessage('Login dulu buat ikut latihan trading.', 'error');
            return;
        }
        if (!(amountNum > 0)) {
            showMessage('Masukkan jumlah lebih dari 0.', 'error');
            return;
        }
        if (orderType === 'limit' && !(parseFloat(limitPrice) > 0)) {
            showMessage('Masukkan harga limit yang valid.', 'error');
            return;
        }
        if (validationError) {
            showMessage(validationError, 'error', 6000);
            return;
        }
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN || !connected) {
            showMessage('Koneksi lagi nggak nyambung, order belum terkirim.', 'error');
            return;
        }
        try {
            ws.send(JSON.stringify({
                action: 'trade',
                assetId: selectedAsset.id,
                side: isBuying ? 'buy' : 'sell',
                type: orderType,
                price: orderType === 'limit' ? parseFloat(limitPrice) : undefined,
                amount: amountNum,
            }));
        } catch (err) {
            console.error('Send trade error:', err);
            showMessage('Gagal mengirim order.', 'error');
            return;
        }
        // Belum berhasil apa-apa: tunggu konfirmasi server
        // (trade_executed / order_placed / trade_error).
        setIsTrading(true);
        clearTradeTimeout();
        tradeTimeoutRef.current = setTimeout(() => {
            tradeTimeoutRef.current = null;
            setIsTrading(false);
            showMessage('Server belum membalas. Cek order terbuka dulu sebelum coba lagi, biar nggak dobel.', 'error', 6000);
        }, 15000);
    };

    const cancelOrder = (order: OpenOrder) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN || !connected) {
            showMessage('Koneksi lagi nggak nyambung, pembatalan belum terkirim.', 'error');
            return;
        }
        try {
            ws.send(JSON.stringify({ action: 'cancel', orderId: order.id, assetId: order.assetId }));
        } catch {
            showMessage('Gagal mengirim pembatalan.', 'error');
            return;
        }
        // Order tetap tampil sampai server balas order_cancelled.
        setCancellingIds((prev) => new Set(prev).add(order.id));
        if (cancelTimeoutRef.current) clearTimeout(cancelTimeoutRef.current);
        cancelTimeoutRef.current = setTimeout(() => {
            cancelTimeoutRef.current = null;
            setCancellingIds(new Set());
            showMessage('Server belum membalas pembatalan. Cek lagi sebentar.', 'error', 6000);
        }, 15000);
    };

    const formatPrice = (price: number | undefined): string => {
        if (price === undefined || price === null || isNaN(price) || price <= 0) return '—';
        return price.toLocaleString('id-ID', { maximumFractionDigits: 2 });
    };

    const formatPct = (pct: number): string =>
        `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(2).replace('.', ',')}%`;

    const asks = [...(depth?.asks || [])].slice(0, 8).reverse();
    const bids = (depth?.bids || []).slice(0, 8);
    const maxDepthAmount = Math.max(0, ...asks.map((a) => a.amount), ...bids.map((b) => b.amount));
    const hasReferencePrice = selectedAsset.referencePrice > 0;
    const hasLastTrade = selectedAsset.price > 0;
    const lastTradeDiffers =
        !hasLastTrade ||
        !hasReferencePrice ||
        Math.abs(selectedAsset.price - selectedAsset.referencePrice) >= 0.01;

    // Field price-engine ditampilkan apa adanya; bentuk finalnya belum
    // dikunci backend, jadi ambil dari beberapa nama yang masuk akal.
    const engine = priceEngine && typeof priceEngine === 'object' ? priceEngine : null;
    const engineSeedRaw =
        engine?.seed ?? engine?.dailySeed ?? engine?.seedHash ?? engine?.hash ??
        engine?.todaySeed ?? engine?.benih ?? engine?.seedInfo?.seed ?? engine?.seedInfo?.hash;
    const engineSeed =
        engineSeedRaw === undefined || engineSeedRaw === null
            ? null
            : typeof engineSeedRaw === 'object'
                ? JSON.stringify(engineSeedRaw)
                : String(engineSeedRaw);
    const engineDate = engine?.date ?? engine?.day ?? engine?.tanggal ?? engine?.seedDate ?? null;
    const engineFormula =
        typeof engine?.formula === 'string' ? engine.formula
        : typeof engine?.rumus === 'string' ? engine.rumus
        : null;
    const engineParamsObj = engine?.params ?? engine?.parameters ?? engine?.config ?? null;
    let engineParamEntries = primitiveEntries(engineParamsObj);
    if (engineParamEntries.length === 0 && engine) {
        const knownKeys = [
            'initialPrice', 'startPrice', 'referencePrice', 'intervalSeconds', 'tickIntervalMs',
            'maxChangePct', 'maxStepPct', 'pressureWeight', 'randomWeight', 'noiseWeight',
            'buyPressure', 'sellPressure', 'liquidity', 'systemLiquidity',
        ];
        engineParamEntries = knownKeys
            .filter((k) => ['string', 'number', 'boolean'].includes(typeof engine[k]))
            .map((k) => [k, String(engine[k])] as [string, string]);
    }
    const engineLastTick = engine?.lastTick ?? engine?.latestTick ?? engine?.tick ?? null;
    const engineLastTickEntries = primitiveEntries(engineLastTick, 6);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-[var(--accent-text)]" />
                    <p className="text-[var(--muted)] text-sm">Menghubungkan ke server...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
            {message && (
                <div className={`fixed top-20 right-4 left-4 sm:left-auto z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
                    message.type === 'success' ? 'bg-[#0ecb81] text-white' : 'bg-[#f6465d] text-white'
                }`}>
                    {message.text}
                </div>
            )}

            <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between sticky top-0 z-30">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="flex items-center text-[var(--muted)] hover:text-[var(--text)] transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-lg text-[var(--accent-text)] bg-[var(--surface-hover)]">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className={`${displayFont} text-lg font-bold flex items-center gap-2`}>
                                ASUMA/IDR
                                <span className="text-xs font-normal text-[var(--muted)]">AsumaBot</span>
                            </h1>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3 sm:gap-4">
                    <ThemeToggle />
                    <div className="flex items-center gap-2 text-sm">
                        <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-[var(--muted)] animate-pulse'}`} />
                        <span className="text-[var(--muted)]">
                            {connected ? 'Terhubung' : 'Menyambung ulang'}
                        </span>
                    </div>
                    {isGuest && (
                        <button onClick={() => router.push('/login')} className="px-4 py-2 bg-[#2563EB] text-white text-sm font-semibold rounded-lg hover:bg-[#1D4ED8] transition-colors flex items-center gap-2">
                            <LogIn className="w-4 h-4" /> Login
                        </button>
                    )}
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto px-4 pt-4">
                <div className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                    <GraduationCap className="w-5 h-5 shrink-0 text-[var(--accent-text)] mt-0.5" />
                    <p className="text-sm text-[var(--muted)]">
                        <span className="font-semibold text-[var(--text)]">Ini simulator buat belajar trading.</span>{' '}
                        Saldo dan asetnya mainan, nggak pakai uang asli, dan ini bukan bursa atau layanan
                        investasi sungguhan. Nggak ada janji untung di sini, yang ada cuma tempat latihan
                        biar paham cara order bekerja.
                    </p>
                </div>

                {!connected && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
                        <p className="flex items-center gap-2 text-sm text-[var(--text)]">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                            {everConnected
                                ? 'Koneksi ke server putus. Angka yang tampil adalah data terakhir, order belum bisa dikirim.'
                                : 'Server trading lagi nggak nyambung, jadi belum ada data yang bisa ditampilkan.'}
                        </p>
                        <button onClick={handleManualReconnect} className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]">
                            <RefreshCw className="w-3.5 h-3.5" /> Coba sambung lagi
                        </button>
                    </div>
                )}
            </div>

            <div className="max-w-[1600px] mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-9 space-y-4">
                    <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] p-4">
                        <div className="flex flex-col xl:flex-row xl:items-start justify-between mb-4 gap-4">
                            <div>
                                <p className="text-xs text-[var(--muted)] mb-1">Harga acuan</p>
                                <div className="flex flex-wrap items-baseline gap-3">
                                    <div
                                        className={`${displayFont} text-3xl sm:text-4xl font-extrabold tracking-tight rounded-lg px-2 -ml-2 transition-all duration-300 ${
                                            priceDirection === 'up'
                                                ? 'text-[#0ecb81] bg-[#0ecb81]/10'
                                                : priceDirection === 'down'
                                                    ? 'text-[#f6465d] bg-[#f6465d]/10'
                                                    : 'text-[var(--text)] bg-transparent'
                                        }`}
                                    >
                                        {hasReferencePrice
                                            ? `Rp ${formatPrice(selectedAsset.referencePrice)}`
                                            : <span className="text-xl sm:text-2xl text-[var(--muted)]">Menunggu harga acuan…</span>}
                                    </div>
                                    {hasReferencePrice && selectedAsset.hasChange24h && (
                                        <div className={`flex items-center gap-1 text-sm font-medium ${selectedAsset.change >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                                            {selectedAsset.change >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                            {formatPct(selectedAsset.change)}
                                            <span className="text-xs font-normal text-[var(--muted)]">tick terakhir</span>
                                        </div>
                                    )}
                                </div>
                                {lastTradeDiffers && (
                                    <p className="mt-1.5 text-xs text-[var(--muted)]">
                                        Trade terakhir:{' '}
                                        {hasLastTrade
                                            ? <span className={`${monoFont} text-[var(--text)]`}>Rp {formatPrice(selectedAsset.price)}</span>
                                            : 'Belum ada trade'}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
                                <div className="flex gap-6 text-xs">
                                    <div><span className="text-[var(--muted)] block">Tertinggi 24j</span><span className="font-semibold">{selectedAsset.high24h > 0 ? `Rp ${formatPrice(selectedAsset.high24h)}` : '—'}</span></div>
                                    <div><span className="text-[var(--muted)] block">Terendah 24j</span><span className="font-semibold">{selectedAsset.low24h > 0 ? `Rp ${formatPrice(selectedAsset.low24h)}` : '—'}</span></div>
                                    <div><span className="text-[var(--muted)] block">Volume 24j</span><span className="font-semibold">{selectedAsset.volume24h > 0 ? (selectedAsset.volume24h / 1000000).toFixed(1).replace('.', ',') + 'M' : '—'}</span></div>
                                </div>
                                <div className="flex bg-[var(--surface-hover)] rounded-lg p-1">
                                    {TIMEFRAMES.map((tf) => (
                                        <button
                                            key={tf}
                                            onClick={() => setTimeframe(tf)}
                                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                                                timeframe === tf ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'
                                            }`}
                                        >
                                            {tf}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            <div ref={chartContainerRef} className="w-full h-[400px] rounded-lg overflow-hidden" />
                            {hasReferencePrice && (
                                <div className={`${monoFont} absolute top-2 left-2 z-10 pointer-events-none flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)]/90 px-2 py-1 text-xs text-[var(--text)]`}>
                                    <span className="inline-block h-0 w-4 border-t-2 border-dashed border-[#2563EB]" />
                                    Harga acuan Rp {formatPrice(selectedAsset.referencePrice)}
                                </div>
                            )}
                            {!hasCandles && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-lg text-center px-4 pointer-events-none">
                                    <p className="text-sm font-medium text-[var(--text)]">Belum ada transaksi</p>
                                    <p className="text-xs text-[var(--muted)] max-w-sm">
                                        Candle terbentuk dari transaksi nyata, bukan dari harga acuan.
                                        Harga acuannya tetap bergerak di atas dan di garis biru ini;
                                        begitu ada trade yang cocok, candle pertamanya muncul di sini.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {!isGuest && (
                        <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] p-4">
                            <div className="flex gap-4 mb-4 border-b border-[var(--border)] pb-4">
                                <button onClick={() => setIsBuying(true)} className={`flex-1 py-2 text-center font-bold rounded-lg transition-all ${isBuying ? 'bg-[#0ecb81]/10 text-[#0ecb81]' : 'text-[var(--muted)]'}`}>Beli</button>
                                <button onClick={() => setIsBuying(false)} className={`flex-1 py-2 text-center font-bold rounded-lg transition-all ${!isBuying ? 'bg-[#f6465d]/10 text-[#f6465d]' : 'text-[var(--muted)]'}`}>Jual</button>
                            </div>

                            <div className="flex gap-2 mb-4">
                                <button onClick={() => setOrderType('market')} className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${orderType === 'market' ? 'bg-[#2563EB] text-white' : 'text-[var(--muted)]'}`}>Market</button>
                                <button onClick={() => setOrderType('limit')} className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${orderType === 'limit' ? 'bg-[#2563EB] text-white' : 'text-[var(--muted)]'}`}>Limit</button>
                            </div>

                            <div className="space-y-4">
                                {orderType === 'limit' && (
                                    <div>
                                        <label className="text-xs text-[var(--muted)] mb-1 block">Harga (IDR)</label>
                                        <input type="number" min="0" value={limitPrice} onChange={(e) => { limitInitRef.current = true; setLimitPrice(e.target.value); }} placeholder="Harga yang kamu mau" className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
                                    </div>
                                )}
                                <div>
                                    <label className="text-xs text-[var(--muted)] mb-1 block">
                                        Jumlah ASUMA
                                        {!isBuying ? ` · kamu punya ${holding}` : ''}
                                        {isBuying && balance !== null ? ` · saldo bebas Rp ${formatRupiah(balance)}` : ''}
                                    </label>
                                    <input type="number" min="0" value={tradeAmount} onChange={(e) => setTradeAmount(e.target.value)} placeholder="0.00" className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
                                    <div className="flex gap-2 mt-2">
                                        {[25, 50, 75, 100].map((pct) => (
                                            <button key={pct} onClick={() => handlePercentClick(pct)} className="flex-1 py-1 text-xs rounded bg-[var(--surface-hover)] transition-colors">{pct}%</button>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-[var(--surface)] rounded-lg p-3 space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-[var(--muted)]">Estimasi Total</span><span className="font-medium">{estimatePrice > 0 ? `Rp ${estimatedTotal.toLocaleString('id-ID')}` : '—'}</span></div>
                                    <div className="flex justify-between"><span className="text-[var(--muted)]">Fee (0,1%)</span><span className="font-medium">{estimatePrice > 0 ? `Rp ${fee.toLocaleString('id-ID')}` : '—'}</span></div>
                                    <div className="flex justify-between border-t border-[var(--border)] pt-2">
                                        <span className="text-[var(--muted)]">{isBuying ? 'Total dibayar (termasuk fee)' : 'Total diterima (setelah fee)'}</span>
                                        <span className="font-bold text-[var(--accent-text)]">
                                            {estimatePrice > 0 ? `Rp ${(isBuying ? buyNeeded : estimatedTotal - fee).toLocaleString('id-ID')}` : '—'}
                                        </span>
                                    </div>
                                    {orderType === 'market' && (
                                        <p className="text-xs text-[var(--muted)]">
                                            Order market mengambil harga lawan terbaik di order book; kalau bukunya
                                            kosong, lawannya likuiditas sistem di sekitar harga acuan. Total akhirnya
                                            bisa beda dari estimasi ini, hasil pastinya dari konfirmasi server.
                                        </p>
                                    )}
                                </div>

                                {validationError && (
                                    <p className="flex items-start gap-2 text-sm text-[#f6465d]">
                                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> {validationError}
                                    </p>
                                )}

                                <button
                                    onClick={handleTrade}
                                    disabled={isTrading || !connected || !!validationError || !(amountNum > 0)}
                                    className={`w-full py-3.5 rounded-lg font-bold text-white transition-all disabled:opacity-50 ${isBuying ? 'bg-[#0ecb81] hover:bg-[#0ecb81]/90' : 'bg-[#f6465d] hover:bg-[#f6465d]/90'}`}
                                >
                                    {isTrading
                                        ? <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Menunggu konfirmasi server…</span>
                                        : `Kirim order ${isBuying ? 'beli' : 'jual'}`}
                                </button>
                            </div>
                        </div>
                    )}

                    {isGuest && (
                        <div className="bg-[#2563EB]/10 border border-[#2563EB] rounded-xl p-6 text-center">
                            <p className="text-[var(--accent-text)] font-bold mb-2">Kamu lagi lihat-lihat sebagai tamu</p>
                            <p className="text-sm text-[var(--muted)] mb-4">Harga acuan dan order book di atas data nyata dari server. Login buat ikut latihan order pakai saldo mainan.</p>
                            <button onClick={() => router.push('/login')} className="px-6 py-2.5 bg-[#2563EB] text-white font-semibold rounded-lg hover:bg-[#1D4ED8] transition-colors inline-flex items-center gap-2">
                                <LogIn className="w-4 h-4" /> Login Sekarang
                            </button>
                        </div>
                    )}

                    {!isGuest && (
                        <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] overflow-hidden">
                            <div className="flex border-b border-[var(--border)]">
                                <button onClick={() => setActiveTab('open')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'open' ? 'text-[var(--accent-text)] border-b-2 border-[#2563EB]' : 'text-[var(--muted)]'}`}>Order Terbuka ({openOrders.length})</button>
                                <button onClick={() => setActiveTab('history')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'history' ? 'text-[var(--accent-text)] border-b-2 border-[#2563EB]' : 'text-[var(--muted)]'}`}>Transaksi Pasar Terakhir</button>
                            </div>
                            <div className="p-4">
                                {activeTab === 'open' && (
                                    openOrders.length === 0 ? (
                                        <div className="text-center py-8 text-[var(--muted)] text-sm">Tidak ada order terbuka</div>
                                    ) : (
                                        <div className="space-y-2">
                                            {openOrders.map((order) => (
                                                <div key={order.id} className="flex items-center justify-between gap-3 p-3 bg-[var(--surface)] rounded-lg text-sm">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <span className={`font-bold px-2 py-0.5 rounded text-xs ${order.side === 'buy' ? 'bg-[#0ecb81]/10 text-[#0ecb81]' : 'bg-[#f6465d]/10 text-[#f6465d]'}`}>
                                                            {order.side === 'buy' ? 'BUY' : 'SELL'}
                                                        </span>
                                                        <div>
                                                            <div className="font-medium">{order.symbol} <span className="text-[var(--muted)] text-xs">{order.type === 'market' ? 'Market' : 'Limit'}</span></div>
                                                            <div className="text-xs text-[var(--muted)]">
                                                                {order.time}
                                                                {order.filledAmount > 0 ? ` · terisi ${order.filledAmount}, sisa ${order.amount}` : ' · belum terisi'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <div className="font-medium">{order.amount} @ Rp {order.price.toLocaleString('id-ID')}</div>
                                                        <div className="text-xs text-[var(--muted)]">Total: Rp {(order.amount * order.price).toLocaleString('id-ID')}</div>
                                                    </div>
                                                    <button
                                                        onClick={() => cancelOrder(order)}
                                                        disabled={cancellingIds.has(order.id)}
                                                        title="Batalkan order"
                                                        className="p-2 text-[var(--muted)] hover:text-red-500 transition-colors disabled:opacity-50 shrink-0"
                                                    >
                                                        {cancellingIds.has(order.id)
                                                            ? <Loader2 className="w-4 h-4 animate-spin" />
                                                            : <X className="w-4 h-4" />}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}
                                {activeTab === 'history' && (
                                    lastTrades.length === 0 ? (
                                        <div className="text-center py-8 text-[var(--muted)] text-sm">Belum ada transaksi pasar sejak halaman ini dibuka.</div>
                                    ) : (
                                        <div className="space-y-1">
                                            {lastTrades.map((trade) => (
                                                <div key={trade.id} className="flex justify-between px-2 py-1.5 text-sm">
                                                    <span className="font-medium">{trade.assetId.toUpperCase()}</span>
                                                    <span className={trade.side === 'buy' ? 'text-[#0ecb81]' : 'text-[#f6465d]'}>Rp {formatPrice(trade.price)}</span>
                                                    <span className="text-[var(--muted)]">{trade.amount}</span>
                                                    <span className="text-[var(--muted)]">{trade.time}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-3 space-y-4">
                    <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] overflow-hidden">
                        <div className="p-3 border-b border-[var(--border)] flex justify-between text-xs font-semibold text-[var(--muted)]">
                            <span>Order Book · Harga</span><span>Jumlah</span>
                        </div>
                        <div className="max-h-[180px] overflow-y-auto">
                            {asks.length === 0 ? (
                                <div className="px-3 py-3 text-xs text-[var(--muted)]">Belum ada yang pasang jual.</div>
                            ) : asks.map((level, i) => (
                                <div key={`ask-${level.price}-${i}`} className="flex justify-between px-3 py-1 text-xs relative">
                                    <div className="absolute right-0 top-0 bottom-0 bg-[#f6465d]/10" style={{ width: maxDepthAmount > 0 ? `${(level.amount / maxDepthAmount) * 100}%` : '0%' }} />
                                    <span className="text-[#f6465d] relative z-10">{formatPrice(level.price)}</span>
                                    <span className="text-[var(--muted)] relative z-10">{level.amount}</span>
                                </div>
                            ))}
                        </div>
                        <div className="py-2 px-3 text-center border-y border-[var(--border)] bg-[var(--surface)]">
                            <div className="text-[11px] text-[var(--muted)]">Harga acuan</div>
                            <div className={`${monoFont} text-lg font-bold ${hasReferencePrice ? (priceDirection === 'up' ? 'text-[#0ecb81]' : priceDirection === 'down' ? 'text-[#f6465d]' : 'text-[var(--text)]') : 'text-[var(--muted)] text-sm'} transition-colors duration-300`}>
                                {hasReferencePrice ? formatPrice(selectedAsset.referencePrice) : 'Menunggu harga acuan…'}
                            </div>
                            {lastTradeDiffers && (
                                <div className="text-[11px] text-[var(--muted)]">
                                    Trade terakhir: {hasLastTrade ? `Rp ${formatPrice(selectedAsset.price)}` : 'Belum ada trade'}
                                </div>
                            )}
                        </div>
                        <div className="max-h-[180px] overflow-y-auto">
                            {bids.length === 0 ? (
                                <div className="px-3 py-3 text-xs text-[var(--muted)]">Belum ada yang pasang beli.</div>
                            ) : bids.map((level, i) => (
                                <div key={`bid-${level.price}-${i}`} className="flex justify-between px-3 py-1 text-xs relative">
                                    <div className="absolute right-0 top-0 bottom-0 bg-[#0ecb81]/10" style={{ width: maxDepthAmount > 0 ? `${(level.amount / maxDepthAmount) * 100}%` : '0%' }} />
                                    <span className="text-[#0ecb81] relative z-10">{formatPrice(level.price)}</span>
                                    <span className="text-[var(--muted)] relative z-10">{level.amount}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] overflow-hidden">
                        <div className="p-3 border-b border-[var(--border)] text-xs font-semibold text-[var(--muted)] flex items-center gap-2">
                            <Activity className="w-3 h-3" /> Transaksi Terakhir
                        </div>
                        <div className="max-h-[200px] overflow-y-auto">
                            {lastTrades.filter((t) => t.assetId === ASUMA_ID).length === 0 ? (
                                <div className="text-center py-4 text-[var(--muted)] text-xs">Belum ada transaksi</div>
                            ) : (
                                lastTrades.filter((t) => t.assetId === ASUMA_ID).map((trade) => (
                                    <div key={trade.id} className="flex justify-between px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)]">
                                        <span className={trade.side === 'buy' ? 'text-[#0ecb81]' : 'text-[#f6465d]'}>{formatPrice(trade.price)}</span>
                                        <span className="text-[var(--muted)]">{trade.amount}</span>
                                        <span className="text-[var(--muted)]">{trade.time}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {!isGuest && (
                        <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] p-4">
                            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm"><Wallet className="w-4 h-4" /> Saldo & Aset</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center p-3 bg-[var(--surface)] rounded-lg">
                                    <span className="text-sm text-[var(--muted)]">Saldo bebas (IDR)</span>
                                    <span className="font-bold">{balance !== null ? `Rp ${formatRupiah(balance)}` : '—'}</span>
                                </div>
                                {heldInOrders > 0 && (
                                    <div className="flex justify-between items-center p-3 bg-[var(--surface)] rounded-lg">
                                        <span className="text-sm text-[var(--muted)]">Tertahan di order terbuka</span>
                                        <span className="font-semibold">Rp {formatRupiah(heldInOrders)}</span>
                                    </div>
                                )}
                                <div>
                                    <button
                                        type="button"
                                        onClick={handleTopup}
                                        disabled={topupLoading || topupOnCooldown}
                                        className="w-full px-4 py-2.5 bg-[#2563EB] text-white text-sm font-semibold rounded-lg hover:bg-[#1D4ED8] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#2563EB]"
                                    >
                                        {topupLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        {topupLoading
                                            ? 'Mengisi saldo…'
                                            : topupOnCooldown
                                                ? `Isi lagi dalam ${formatRemaining(topupCooldownMs)}`
                                                : 'Isi saldo mainan +100.000'}
                                    </button>
                                    <p className="mt-1.5 text-xs text-[var(--muted)]">
                                        Saldo simulasi buat latihan, bukan uang asli dan nggak bisa
                                        ditukar apa pun. Bisa diisi lagi tiap 1 jam.
                                    </p>
                                </div>
                                {portfolio.filter((p) => p.id === ASUMA_ID && p.amount > 0).map((p) => {
                                    const priceKnown = hasReferencePrice;
                                    const currentValue = priceKnown ? p.amount * selectedAsset.referencePrice : null;
                                    const pnlPercent = priceKnown && p.buyPrice > 0 ? ((selectedAsset.referencePrice - p.buyPrice) / p.buyPrice) * 100 : null;
                                    return (
                                        <div key={p.id} className="flex justify-between items-center p-3 bg-[var(--surface)] rounded-lg">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm">ASUMA</span>
                                                    <span className="text-xs text-[var(--muted)]">{p.amount}</span>
                                                </div>
                                                <div className="text-xs font-medium text-[var(--muted)]">
                                                    {pnlPercent !== null
                                                        ? <span className={pnlPercent >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}>{formatPct(pnlPercent)} dari harga beli rata-rata (harga acuan)</span>
                                                        : 'belum ada harga acuan'}
                                                </div>
                                            </div>
                                            <span className="font-medium text-sm">{currentValue !== null ? `Rp ${currentValue.toLocaleString('id-ID')}` : '—'}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto px-4 pb-8">
                <section className="bg-[var(--surface)] rounded-xl border border-[var(--border)] p-4 sm:p-6">
                    <h2 className={`${displayFont} text-xl font-extrabold tracking-tight mb-3`}>Cara harga ASUMA bergerak</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-3 text-sm leading-relaxed text-[var(--muted)]">
                            <p>
                                Harga acuan ASUMA mulai dari Rp1.000 dan digerakkan mesin tiap 5 detik.
                                Bukan admin yang pencet tombol, di sini memang nggak ada tombol buat
                                naikin atau nurunin harga manual.
                            </p>
                            <p>
                                Geraknya dari dua hal: tekanan beli/jual pengguna, ditambah komponen
                                acak dari benih publik yang ganti tiap hari. Makin ramai yang beli
                                dibanding jual, harga makin terdorong naik, begitu juga sebaliknya.
                                Benihnya ditampilkan di sini, jadi siapa pun bisa cek bahan acaknya,
                                tapi gerakan berikutnya tetap nggak bisa ditebak persis.
                            </p>
                            <p>
                                Sekali bergerak, batasnya ±0,5% per 5 detik. Harganya bisa jalan terus,
                                tapi nggak lompat liar dalam sekali tick.
                            </p>
                            <p>
                                Likuiditas dari sistem mengikuti harga acuan ini, jadi order kamu tetap
                                punya lawan dari sistem di sekitar harga acuan walau belum ada pengguna
                                lain yang pasang order sebaliknya. Candle di grafik tetap cuma dari
                                transaksi nyata; garis biru putus-putus itu harga acuannya.
                            </p>
                        </div>
                        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] p-4 space-y-4">
                            <div>
                                <p className="text-xs font-semibold text-[var(--muted)] mb-1">
                                    Benih hari ini{engineDate ? ` · ${String(engineDate)}` : ''}
                                </p>
                                {engineSeed ? (
                                    <p className={`${monoFont} text-xs break-all text-[var(--text)]`}>{engineSeed}</p>
                                ) : priceEngineFailed ? (
                                    <p className="text-sm text-[var(--muted)]">
                                        Benih hari ini belum termuat dari server. Rumusnya tetap seperti
                                        di samping; muat ulang halaman nanti buat lihat benihnya.
                                    </p>
                                ) : engine ? (
                                    <p className="text-sm text-[var(--muted)]">Server belum mengirim benih hari ini.</p>
                                ) : (
                                    <p className="text-sm text-[var(--muted)]">Memuat benih hari ini…</p>
                                )}
                            </div>
                            {engineFormula && (
                                <div>
                                    <p className="text-xs font-semibold text-[var(--muted)] mb-1">Rumus dari server</p>
                                    <p className={`${monoFont} text-xs break-words text-[var(--text)]`}>{engineFormula}</p>
                                </div>
                            )}
                            {engineParamEntries.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-[var(--muted)] mb-1">Parameter</p>
                                    <dl className={`${monoFont} text-xs space-y-1`}>
                                        {engineParamEntries.map(([key, value]) => (
                                            <div key={key} className="flex flex-wrap justify-between gap-x-4">
                                                <dt className="text-[var(--muted)]">{key}</dt>
                                                <dd className="text-[var(--text)] break-all">{value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            )}
                            {engineLastTickEntries.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-[var(--muted)] mb-1">Tick terakhir dari server</p>
                                    <dl className={`${monoFont} text-xs space-y-1`}>
                                        {engineLastTickEntries.map(([key, value]) => (
                                            <div key={key} className="flex flex-wrap justify-between gap-x-4">
                                                <dt className="text-[var(--muted)]">{key}</dt>
                                                <dd className="text-[var(--text)] break-all">{value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
