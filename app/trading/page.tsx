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
// Bahasa panel yang sama dengan Dashboard: datar, radius besar, satu biru
// royal. Hijau/merah hanya untuk arah harga dan sisi order, dengan varian
// lebih gelap di tema terang agar tetap lolos kontras AA.
const panelClass =
    'rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]';
const focusRing =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';
const upText = 'text-[#047857] dark:text-[#0ecb81]';
const downText = 'text-[#be123c] dark:text-[#f6465d]';
const tradeInputClass =
    'min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors hover:border-[var(--border-hover)] focus:border-[#2563EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]';

// Saldo tampil bulat tanpa desimal: 856,485 (desimal koma) gampang
// kebaca jadi 856 ribu. Yang ditampilkan saldo bebas yang bisa dipakai.
function formatRupiah(value: number): string {
    return Math.floor(value).toLocaleString('id-ID');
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
                    showMessage('Koneksi terputus, order belum tentu terkirim. Periksa order terbuka sebelum mencoba lagi.', 'error', 6000);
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
                background: { color: resolvedTheme === 'light' ? '#FFFFFF' : '#14171C' },
                textColor: resolvedTheme === 'light' ? '#4B5563' : '#9AA3AF',
            },
            grid: {
                vertLines: { color: resolvedTheme === 'light' ? '#D9E2EF' : '#262B33' },
                horzLines: { color: resolvedTheme === 'light' ? '#D9E2EF' : '#262B33' },
            },
            crosshair: { mode: 1 },
            rightPriceScale: { borderColor: resolvedTheme === 'light' ? '#D9E2EF' : '#262B33' },
            timeScale: { borderColor: resolvedTheme === 'light' ? '#D9E2EF' : '#262B33', timeVisible: true, secondsVisible: false },
        });
        chartRef.current = chart;

        const candleSeries = chart.addSeries(CandlestickSeries, {
            upColor: resolvedTheme === 'light' ? '#059669' : '#0ecb81',
            downColor: resolvedTheme === 'light' ? '#e11d48' : '#f6465d',
            borderUpColor: resolvedTheme === 'light' ? '#059669' : '#0ecb81',
            borderDownColor: resolvedTheme === 'light' ? '#e11d48' : '#f6465d',
            wickUpColor: resolvedTheme === 'light' ? '#059669' : '#0ecb81',
            wickDownColor: resolvedTheme === 'light' ? '#e11d48' : '#f6465d',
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
            return `Aset tidak cukup. Tersedia ${holding} ASUMA, sedangkan jumlah jual ${amountNum}.`;
        }
        if (amountNum > 0 && estimatePrice > 0 && isBuying && balance !== null && buyNeeded > balance) {
            return `Saldo tidak cukup. Dibutuhkan sekitar Rp ${Math.ceil(buyNeeded).toLocaleString('id-ID')} termasuk biaya, sedangkan saldo bebas saat ini Rp ${formatRupiah(balance)}.`;
        }
        // Market nggak diblokir cuma karena belum pernah ada trade
        // (lastPrice 0): yang penting ada lawan di order book atau harga
        // acuan buat likuiditas sistem. Dua-duanya kosong baru ditahan.
        if (amountNum > 0 && orderType === 'market' && !(marketReferencePrice > 0)) {
            return 'Belum ada lawan di order book dan harga acuan belum termuat, sehingga order market belum dapat diproses. Silakan gunakan order limit.';
        }
        return null;
    }, [tradeAmount, amountNum, orderType, limitPrice, estimatePrice, isBuying, balance, buyNeeded, holding, marketReferencePrice]);

    const handlePercentClick = (pct: number) => {
        if (isBuying) {
            if (balance === null || !(estimatePrice > 0)) {
                showMessage('Harga acuan belum tersedia. Silakan isi harga limit.', 'error');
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
            showMessage('Silakan masuk untuk mengikuti latihan trading.', 'error');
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
            showMessage('Koneksi terputus, order belum terkirim.', 'error');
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
            showMessage('Server belum membalas. Periksa order terbuka sebelum mencoba lagi untuk menghindari order ganda.', 'error', 6000);
        }, 15000);
    };

    const cancelOrder = (order: OpenOrder) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN || !connected) {
            showMessage('Koneksi terputus, pembatalan belum terkirim.', 'error');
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
            showMessage('Server belum membalas pembatalan. Silakan periksa kembali sesaat lagi.', 'error', 6000);
        }, 15000);
    };

    const formatPrice = (price: number | undefined): string => {
        if (price === undefined || price === null || isNaN(price) || price <= 0) return '-';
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
            <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)] px-4" aria-busy="true">
                <div className={`${panelClass} flex w-full max-w-sm flex-col items-center gap-3 p-6 text-center`}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]" aria-hidden="true">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </span>
                    <p className="text-sm text-[var(--muted)]">Menghubungkan ke server trading…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
            {message && (
                <div
                    role={message.type === 'error' ? 'alert' : 'status'}
                    className={`fixed top-20 right-4 left-4 z-50 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-[var(--shadow-float)] sm:left-auto sm:max-w-sm ${
                        message.type === 'success' ? 'bg-[#047857]' : 'bg-[#be123c]'
                    }`}
                >
                    {message.text}
                </div>
            )}

            <header className="sticky top-3 z-30 mx-auto w-full max-w-[1600px] px-4">
                <div className={`${panelClass} flex items-center justify-between gap-2 px-2.5 py-2 sm:px-3`}>
                    <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
                        <Link
                            href={isGuest ? '/' : '/dashboard'}
                            aria-label={isGuest ? 'Kembali ke Beranda' : 'Kembali ke Dashboard'}
                            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
                        >
                            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                        </Link>
                        <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)] min-[400px]:flex" aria-hidden="true">
                            <TrendingUp className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <h1 className={`${displayFont} flex flex-wrap items-baseline gap-x-2 text-base font-extrabold tracking-tight sm:text-lg`}>
                                ASUMA/IDR
                                <span className="text-xs font-medium text-[var(--muted)]">AsumaBot</span>
                            </h1>
                            <p className="flex items-center gap-1.5 text-xs text-[var(--muted)]" aria-live="polite">
                                <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${connected ? 'bg-green-500' : 'bg-[var(--muted)]'}`}
                                    aria-hidden="true"
                                />
                                {connected ? 'Terhubung' : 'Menyambung ulang'}
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
                        <ThemeToggle />
                        {isGuest && (
                            <button
                                type="button"
                                onClick={() => router.push('/login')}
                                className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] ${focusRing}`}
                            >
                                <LogIn className="h-4 w-4" aria-hidden="true" /> Masuk
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-[1600px] px-4 pt-4">
                <div className={`${panelClass} flex items-start gap-3 p-4 sm:p-5`}>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]" aria-hidden="true">
                        <GraduationCap className="h-5 w-5" />
                    </span>
                    <p className="min-w-0 pt-1 text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
                        <span className="font-semibold text-[var(--text)]">Simulator edukasi trading.</span>{' '}
                        Saldo dan aset bersifat simulasi, bukan uang asli. Asuma bukan bursa atau layanan
                        investasi dan tidak menjanjikan keuntungan. Gunakan halaman ini untuk memahami
                        cara kerja order.
                    </p>
                </div>

                {!connected && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-amber-500/40 bg-amber-500/10 p-4 sm:p-5" role="alert">
                        <p className="flex min-w-0 items-center gap-2 text-sm leading-relaxed text-[var(--text)]">
                            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                            {everConnected
                                ? 'Koneksi ke server terputus. Angka yang tampil adalah data terakhir, dan order belum dapat dikirim.'
                                : 'Server trading belum terhubung. Data belum dapat ditampilkan.'}
                        </p>
                        <button type="button" onClick={handleManualReconnect} className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] ${focusRing}`}>
                            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Coba hubungkan lagi
                        </button>
                    </div>
                )}
            </div>

            <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 p-4 lg:grid-cols-12">
                <div className="min-w-0 space-y-4 lg:col-span-9">
                    <section aria-label="Grafik harga ASUMA" className={`${panelClass} p-4 sm:p-5`}>
                        <div className="flex flex-col xl:flex-row xl:items-start justify-between mb-4 gap-4">
                            <div className="min-w-0">
                                <p className="mb-1 text-sm font-medium text-[var(--muted)]">Harga acuan</p>
                                <div className="flex flex-wrap items-baseline gap-3">
                                    <div
                                        className={`${displayFont} -ml-2 rounded-2xl px-2 text-[clamp(1.75rem,1.4rem+2vw,2.5rem)] font-extrabold leading-none tracking-tight transition-colors duration-300 ${
                                            priceDirection === 'up'
                                                ? `${upText} bg-[#0ecb81]/10`
                                                : priceDirection === 'down'
                                                    ? `${downText} bg-[#f6465d]/10`
                                                    : 'text-[var(--text)] bg-transparent'
                                        }`}
                                    >
                                        {hasReferencePrice
                                            ? `Rp ${formatPrice(selectedAsset.referencePrice)}`
                                            : <span className="text-xl sm:text-2xl text-[var(--muted)]">Menunggu harga acuan…</span>}
                                    </div>
                                    {hasReferencePrice && selectedAsset.hasChange24h && (
                                        <div className={`flex items-center gap-1 text-sm font-semibold ${selectedAsset.change >= 0 ? upText : downText}`}>
                                            {selectedAsset.change >= 0 ? <ArrowUp className="h-4 w-4" aria-hidden="true" /> : <ArrowDown className="h-4 w-4" aria-hidden="true" />}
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
                            <div className="flex w-full flex-col gap-3 xl:w-auto xl:items-end">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="min-w-0 rounded-2xl bg-[var(--surface-hover)] px-3 py-2.5 text-center"><span className="block text-[11px] font-medium leading-tight text-[var(--muted)]">Tertinggi 24j</span><span className={`${monoFont} mt-0.5 block truncate text-sm font-bold`}>{selectedAsset.high24h > 0 ? `Rp ${formatPrice(selectedAsset.high24h)}` : '-'}</span></div>
                                    <div className="min-w-0 rounded-2xl bg-[var(--surface-hover)] px-3 py-2.5 text-center"><span className="block text-[11px] font-medium leading-tight text-[var(--muted)]">Terendah 24j</span><span className={`${monoFont} mt-0.5 block truncate text-sm font-bold`}>{selectedAsset.low24h > 0 ? `Rp ${formatPrice(selectedAsset.low24h)}` : '-'}</span></div>
                                    <div className="min-w-0 rounded-2xl bg-[var(--surface-hover)] px-3 py-2.5 text-center"><span className="block text-[11px] font-medium leading-tight text-[var(--muted)]">Volume 24j</span><span className={`${monoFont} mt-0.5 block truncate text-sm font-bold`}>{selectedAsset.volume24h > 0 ? (selectedAsset.volume24h / 1000000).toFixed(1).replace('.', ',') + 'M' : '-'}</span></div>
                                </div>
                                <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-[var(--surface-hover)] p-1" role="group" aria-label="Rentang waktu grafik">
                                    {TIMEFRAMES.map((tf) => (
                                        <button
                                            key={tf}
                                            type="button"
                                            aria-pressed={timeframe === tf}
                                            onClick={() => setTimeframe(tf)}
                                            className={`min-h-11 flex-1 rounded-full px-3 text-xs font-semibold transition-colors ${focusRing} ${
                                                timeframe === tf ? 'bg-[#2563EB] text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'
                                            }`}
                                        >
                                            {tf}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            <div ref={chartContainerRef} className="h-[400px] w-full overflow-hidden rounded-2xl" role="img" aria-label="Grafik candle ASUMA dari transaksi nyata" />
                            {hasReferencePrice && (
                                <div className={`${monoFont} pointer-events-none absolute left-2 top-2 z-10 flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--text)]`}>
                                    <span className="inline-block h-0 w-4 border-t-2 border-dashed border-[#2563EB]" aria-hidden="true" />
                                    Harga acuan Rp {formatPrice(selectedAsset.referencePrice)}
                                </div>
                            )}
                            {!hasCandles && (
                                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl px-4 text-center">
                                    <p className="text-sm font-semibold text-[var(--text)]">Belum ada transaksi</p>
                                    <p className="max-w-sm text-xs leading-relaxed text-[var(--muted)]">
                                        Candle terbentuk dari transaksi nyata, bukan dari harga acuan.
                                        Harga acuan tetap bergerak dan ditunjukkan oleh garis biru.
                                        Candle pertama muncul setelah transaksi pertama terjadi.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {!isGuest && (
                        <section aria-label="Formulir order" className={`${panelClass} p-4 sm:p-5`}>
                            <div className="mb-4 flex gap-1 rounded-full bg-[var(--surface-hover)] p-1" role="group" aria-label="Sisi order">
                                <button type="button" aria-pressed={isBuying} onClick={() => setIsBuying(true)} className={`min-h-11 flex-1 rounded-full text-center text-sm font-bold transition-colors ${focusRing} ${isBuying ? 'bg-[#047857] text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Beli</button>
                                <button type="button" aria-pressed={!isBuying} onClick={() => setIsBuying(false)} className={`min-h-11 flex-1 rounded-full text-center text-sm font-bold transition-colors ${focusRing} ${!isBuying ? 'bg-[#be123c] text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Jual</button>
                            </div>

                            <div className="mb-4 flex gap-1 rounded-full bg-[var(--surface-hover)] p-1 sm:max-w-xs" role="group" aria-label="Jenis order">
                                <button type="button" aria-pressed={orderType === 'market'} onClick={() => setOrderType('market')} className={`min-h-11 flex-1 rounded-full text-sm font-semibold transition-colors ${focusRing} ${orderType === 'market' ? 'bg-[#2563EB] text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Market</button>
                                <button type="button" aria-pressed={orderType === 'limit'} onClick={() => setOrderType('limit')} className={`min-h-11 flex-1 rounded-full text-sm font-semibold transition-colors ${focusRing} ${orderType === 'limit' ? 'bg-[#2563EB] text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Limit</button>
                            </div>

                            <div className="space-y-4">
                                {orderType === 'limit' && (
                                    <div>
                                        <label htmlFor="limit-price" className="mb-2 block text-sm font-medium">Harga (IDR)</label>
                                        <input id="limit-price" type="number" inputMode="decimal" min="0" value={limitPrice} onChange={(e) => { limitInitRef.current = true; setLimitPrice(e.target.value); }} placeholder="Harga limit" aria-invalid={!!validationError} className={`${tradeInputClass} ${monoFont}`} />
                                    </div>
                                )}
                                <div>
                                    <label htmlFor="trade-amount" className="mb-2 block text-sm font-medium">
                                        Jumlah ASUMA
                                        <span className="font-normal text-[var(--muted)]">
                                            {!isBuying ? ` · tersedia ${holding}` : ''}
                                            {isBuying && balance !== null ? ` · saldo bebas Rp ${formatRupiah(balance)}` : ''}
                                        </span>
                                    </label>
                                    <input id="trade-amount" type="number" inputMode="decimal" min="0" value={tradeAmount} onChange={(e) => setTradeAmount(e.target.value)} placeholder="0.00" aria-invalid={!!validationError} aria-describedby={validationError ? 'trade-validation' : undefined} className={`${tradeInputClass} ${monoFont}`} />
                                    <div className="mt-2 flex gap-2" role="group" aria-label="Isi jumlah berdasarkan persentase">
                                        {[25, 50, 75, 100].map((pct) => (
                                            <button key={pct} type="button" onClick={() => handlePercentClick(pct)} className={`min-h-11 flex-1 rounded-full bg-[var(--surface-hover)] text-xs font-semibold transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-soft-text)] ${focusRing}`}>{pct}%</button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2 rounded-2xl bg-[var(--surface-hover)] p-4 text-sm">
                                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1"><span className="text-[var(--muted)]">Estimasi total</span><span className={`${monoFont} font-medium`}>{estimatePrice > 0 ? `Rp ${estimatedTotal.toLocaleString('id-ID')}` : '-'}</span></div>
                                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1"><span className="text-[var(--muted)]">Biaya (0,1%)</span><span className={`${monoFont} font-medium`}>{estimatePrice > 0 ? `Rp ${fee.toLocaleString('id-ID')}` : '-'}</span></div>
                                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-[var(--border)] pt-2">
                                        <span className="text-[var(--muted)]">{isBuying ? 'Total dibayar (termasuk biaya)' : 'Total diterima (setelah biaya)'}</span>
                                        <span className={`${monoFont} font-bold text-[var(--accent-text)]`}>
                                            {estimatePrice > 0 ? `Rp ${(isBuying ? buyNeeded : estimatedTotal - fee).toLocaleString('id-ID')}` : '-'}
                                        </span>
                                    </div>
                                    {orderType === 'market' && (
                                        <p className="text-xs leading-relaxed text-[var(--muted)]">
                                            Order market mengambil harga lawan terbaik di order book. Jika order book
                                            kosong, lawan transaksinya adalah likuiditas sistem di sekitar harga
                                            acuan. Total akhir dapat berbeda dari estimasi; hasil resmi mengikuti
                                            konfirmasi server.
                                        </p>
                                    )}
                                </div>

                                {validationError && (
                                    <p id="trade-validation" role="alert" className={`flex items-start gap-2 text-sm leading-relaxed ${downText}`}>
                                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {validationError}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={handleTrade}
                                    disabled={isTrading || !connected || !!validationError || !(amountNum > 0)}
                                    className={`min-h-11 w-full rounded-full py-3.5 text-sm font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focusRing} ${isBuying ? 'bg-[#047857] hover:bg-[#065f46]' : 'bg-[#be123c] hover:bg-[#9f1239]'}`}
                                >
                                    {isTrading
                                        ? <span className="inline-flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Menunggu konfirmasi server…</span>
                                        : `Kirim order ${isBuying ? 'beli' : 'jual'}`}
                                </button>
                            </div>
                        </section>
                    )}

                    {isGuest && (
                        <section aria-label="Mode tamu" className="rounded-[var(--radius-card)] bg-[#2563EB] p-5 text-center text-white shadow-[var(--shadow-card)] sm:p-6">
                            <p className={`${displayFont} text-lg font-extrabold tracking-tight`}>Anda melihat sebagai tamu</p>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white">Harga acuan dan order book berasal dari data server. Masuk untuk berlatih order dengan saldo simulasi.</p>
                            <button type="button" onClick={() => router.push('/login')} className={`mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2563EB]`}>
                                <LogIn className="h-4 w-4" aria-hidden="true" /> Masuk sekarang
                            </button>
                        </section>
                    )}

                    {!isGuest && (
                        <section aria-label="Order dan transaksi pasar" className={`${panelClass} p-4 sm:p-5`}>
                            <div className="flex gap-1 rounded-full bg-[var(--surface-hover)] p-1" role="group" aria-label="Pilihan daftar">
                                <button type="button" aria-pressed={activeTab === 'open'} onClick={() => setActiveTab('open')} className={`min-h-11 flex-1 rounded-full px-3 text-sm font-semibold transition-colors ${focusRing} ${activeTab === 'open' ? 'bg-[#2563EB] text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Order Terbuka ({openOrders.length})</button>
                                <button type="button" aria-pressed={activeTab === 'history'} onClick={() => setActiveTab('history')} className={`min-h-11 flex-1 rounded-full px-3 text-sm font-semibold transition-colors ${focusRing} ${activeTab === 'history' ? 'bg-[#2563EB] text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>Transaksi Pasar Terakhir</button>
                            </div>
                            <div className="pt-4">
                                {activeTab === 'open' && (
                                    openOrders.length === 0 ? (
                                        <p className="rounded-2xl bg-[var(--surface-hover)] px-4 py-8 text-center text-sm text-[var(--muted)]">Tidak ada order terbuka. Order limit yang belum terisi akan tampil di sini.</p>
                                    ) : (
                                        <ul className="space-y-2">
                                            {openOrders.map((order) => (
                                                <li key={order.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--surface-hover)] p-3 text-sm">
                                                    <div className="flex min-w-0 flex-1 items-center gap-3">
                                                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${order.side === 'buy' ? `bg-[#0ecb81]/10 ${upText}` : `bg-[#f6465d]/10 ${downText}`}`}>
                                                            {order.side === 'buy' ? 'BELI' : 'JUAL'}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <div className="font-semibold">{order.symbol} <span className="text-xs font-normal text-[var(--muted)]">{order.type === 'market' ? 'Market' : 'Limit'}</span></div>
                                                            <div className="text-xs leading-relaxed text-[var(--muted)]">
                                                                {order.time}
                                                                {order.filledAmount > 0 ? ` · terisi ${order.filledAmount}, sisa ${order.amount}` : ' · belum terisi'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="shrink-0 text-right">
                                                        <div className={`${monoFont} font-medium`}>{order.amount} @ Rp {order.price.toLocaleString('id-ID')}</div>
                                                        <div className="text-xs text-[var(--muted)]">Total: Rp {(order.amount * order.price).toLocaleString('id-ID')}</div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => cancelOrder(order)}
                                                        disabled={cancellingIds.has(order.id)}
                                                        aria-label={`Batalkan order ${order.side === 'buy' ? 'beli' : 'jual'} ${order.symbol}`}
                                                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-red-400 ${focusRing}`}
                                                    >
                                                        {cancellingIds.has(order.id)
                                                            ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                                            : <X className="h-4 w-4" aria-hidden="true" />}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )
                                )}
                                {activeTab === 'history' && (
                                    lastTrades.length === 0 ? (
                                        <p className="rounded-2xl bg-[var(--surface-hover)] px-4 py-8 text-center text-sm text-[var(--muted)]">Belum ada transaksi pasar sejak halaman ini dibuka.</p>
                                    ) : (
                                        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Transaksi pasar terakhir">
                                            <table className="w-full min-w-[420px] text-sm">
                                                <thead>
                                                    <tr className="border-b border-[var(--border)] text-left text-xs font-semibold text-[var(--muted)]">
                                                        <th scope="col" className="px-2 py-2">Aset</th>
                                                        <th scope="col" className="px-2 py-2 text-right">Harga</th>
                                                        <th scope="col" className="px-2 py-2 text-right">Jumlah</th>
                                                        <th scope="col" className="px-2 py-2 text-right">Waktu</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-[var(--border)]">
                                                    {lastTrades.map((trade) => (
                                                        <tr key={trade.id}>
                                                            <td className="px-2 py-2 font-medium">{trade.assetId.toUpperCase()}</td>
                                                            <td className={`${monoFont} px-2 py-2 text-right font-medium ${trade.side === 'buy' ? upText : downText}`}>Rp {formatPrice(trade.price)}</td>
                                                            <td className={`${monoFont} px-2 py-2 text-right text-[var(--muted)]`}>{trade.amount}</td>
                                                            <td className="px-2 py-2 text-right text-[var(--muted)]">{trade.time}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )
                                )}
                            </div>
                        </section>
                    )}
                </div>

                <div className="min-w-0 space-y-4 lg:col-span-3">
                    <section aria-label="Order book ASUMA" className={`${panelClass} overflow-hidden p-2`}>
                        <div className="flex justify-between px-3 pb-2 pt-2 text-xs font-semibold text-[var(--muted)]">
                            <span>Order Book · Harga</span><span>Jumlah</span>
                        </div>
                        <div className="max-h-[180px] overflow-y-auto">
                            {asks.length === 0 ? (
                                <p className="px-3 py-3 text-xs text-[var(--muted)]">Belum ada order jual.</p>
                            ) : asks.map((level, i) => (
                                <div key={`ask-${level.price}-${i}`} className={`${monoFont} relative flex justify-between rounded-lg px-3 py-1.5 text-xs`}>
                                    <div className="absolute bottom-0 right-0 top-0 rounded-lg bg-[#f6465d]/10" style={{ width: maxDepthAmount > 0 ? `${(level.amount / maxDepthAmount) * 100}%` : '0%' }} aria-hidden="true" />
                                    <span className={`${downText} relative z-10 font-medium`}>{formatPrice(level.price)}</span>
                                    <span className="relative z-10 text-[var(--muted)]">{level.amount}</span>
                                </div>
                            ))}
                        </div>
                        <div className="my-2 rounded-2xl bg-[var(--surface-hover)] px-3 py-2.5 text-center">
                            <div className="text-[11px] font-medium text-[var(--muted)]">Harga acuan</div>
                            <div className={`${monoFont} text-lg font-bold transition-colors duration-300 ${hasReferencePrice ? (priceDirection === 'up' ? upText : priceDirection === 'down' ? downText : 'text-[var(--text)]') : 'text-sm text-[var(--muted)]'}`}>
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
                                <p className="px-3 py-3 text-xs text-[var(--muted)]">Belum ada order beli.</p>
                            ) : bids.map((level, i) => (
                                <div key={`bid-${level.price}-${i}`} className={`${monoFont} relative flex justify-between rounded-lg px-3 py-1.5 text-xs`}>
                                    <div className="absolute bottom-0 right-0 top-0 rounded-lg bg-[#0ecb81]/10" style={{ width: maxDepthAmount > 0 ? `${(level.amount / maxDepthAmount) * 100}%` : '0%' }} aria-hidden="true" />
                                    <span className={`${upText} relative z-10 font-medium`}>{formatPrice(level.price)}</span>
                                    <span className="relative z-10 text-[var(--muted)]">{level.amount}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section aria-label="Transaksi terakhir" className={`${panelClass} overflow-hidden p-2`}>
                        <h2 className="flex items-center gap-2 px-3 pb-2 pt-2 text-xs font-semibold text-[var(--muted)]">
                            <Activity className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" /> Transaksi Terakhir
                        </h2>
                        <div className="max-h-[200px] overflow-y-auto">
                            {lastTrades.filter((t) => t.assetId === ASUMA_ID).length === 0 ? (
                                <p className="px-3 py-4 text-center text-xs text-[var(--muted)]">Belum ada transaksi sejak halaman ini dibuka.</p>
                            ) : (
                                lastTrades.filter((t) => t.assetId === ASUMA_ID).map((trade) => (
                                    <div key={trade.id} className={`${monoFont} flex justify-between gap-3 rounded-lg px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)]`}>
                                        <span className={`font-medium ${trade.side === 'buy' ? upText : downText}`}>{formatPrice(trade.price)}</span>
                                        <span className="text-[var(--muted)]">{trade.amount}</span>
                                        <span className="text-[var(--muted)]">{trade.time}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {!isGuest && (
                        <section aria-label="Saldo dan aset" className="rounded-[var(--radius-card)] bg-[#2563EB] p-4 text-white shadow-[var(--shadow-card)] sm:p-5">
                            <div className="flex items-start justify-between gap-3">
                                <h2 className="text-sm font-medium text-white">Saldo bebas (IDR)</h2>
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15" aria-hidden="true">
                                    <Wallet size={18} />
                                </span>
                            </div>
                            <p className={`${displayFont} mt-1 break-words text-3xl font-extrabold leading-none tracking-tight`}>
                                {balance !== null ? `Rp ${formatRupiah(balance)}` : '-'}
                            </p>
                            <div className="mt-4 space-y-2">
                                {heldInOrders > 0 && (
                                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-white/10 px-3.5 py-3">
                                        <span className="text-sm text-white">Tertahan di order terbuka</span>
                                        <span className={`${monoFont} font-semibold`}>Rp {formatRupiah(heldInOrders)}</span>
                                    </div>
                                )}
                                <p className="text-xs leading-relaxed text-white">
                                    Saldo diperoleh dari permainan dan klaim harian di Asuma. Hasil trading
                                    simulasi menambah atau mengurangi saldo tersebut.
                                </p>
                                {portfolio.filter((p) => p.id === ASUMA_ID && p.amount > 0).map((p) => {
                                    const priceKnown = hasReferencePrice;
                                    const currentValue = priceKnown ? p.amount * selectedAsset.referencePrice : null;
                                    const pnlPercent = priceKnown && p.buyPrice > 0 ? ((selectedAsset.referencePrice - p.buyPrice) / p.buyPrice) * 100 : null;
                                    return (
                                        <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/10 px-3.5 py-3">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-bold">ASUMA</span>
                                                    <span className={`${monoFont} text-xs text-white`}>{p.amount}</span>
                                                </div>
                                                <div className="text-xs font-medium leading-relaxed text-white">
                                                    {pnlPercent !== null
                                                        ? <span>{formatPct(pnlPercent)} dari harga beli rata-rata (harga acuan)</span>
                                                        : 'Belum ada harga acuan'}
                                                </div>
                                            </div>
                                            <span className={`${monoFont} shrink-0 text-sm font-semibold`}>{currentValue !== null ? `Rp ${currentValue.toLocaleString('id-ID')}` : '-'}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}
                </div>
            </div>

            <div className="mx-auto max-w-[1600px] px-4 pb-8">
                <section aria-labelledby="cara-harga-bergerak" className={`${panelClass} p-4 sm:p-5`}>
                    <h2 id="cara-harga-bergerak" className={`${displayFont} mb-3 text-xl font-extrabold tracking-tight`}>Cara harga ASUMA bergerak</h2>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <div className="space-y-3 text-sm leading-relaxed text-[var(--muted)]">
                            <p>
                                Harga acuan ASUMA mulai dari Rp1.000 dan diperbarui mesin setiap 5 detik.
                                Harga tidak diatur secara manual oleh admin.
                            </p>
                            <p>
                                Pergerakan berasal dari tekanan beli dan jual pengguna serta komponen
                                acak dari benih publik yang berganti setiap hari. Tekanan beli yang
                                lebih besar mendorong harga naik, dan sebaliknya. Benih ditampilkan
                                di halaman ini agar komponen acak dapat diverifikasi, tetapi
                                pergerakan berikutnya tetap tidak dapat diprediksi secara tepat.
                            </p>
                            <p>
                                Setiap pergerakan dibatasi ±0,5% per 5 detik, sehingga harga tidak
                                berubah terlalu tajam dalam satu tick.
                            </p>
                            <p>
                                Likuiditas sistem mengikuti harga acuan, sehingga order tetap memiliki
                                lawan dari sistem di sekitar harga tersebut meskipun belum ada pengguna
                                lain dengan order berlawanan. Candle hanya terbentuk dari transaksi
                                nyata; garis biru putus-putus menunjukkan harga acuan.
                            </p>
                        </div>
                        <div className="min-w-0 space-y-4 rounded-2xl bg-[var(--surface-hover)] p-4">
                            <div>
                                <p className="text-xs font-semibold text-[var(--muted)] mb-1">
                                    Benih hari ini{engineDate ? ` · ${String(engineDate)}` : ''}
                                </p>
                                {engineSeed ? (
                                    <p className={`${monoFont} text-xs break-all text-[var(--text)]`}>{engineSeed}</p>
                                ) : priceEngineFailed ? (
                                    <p className="text-sm text-[var(--muted)]">
                                        Benih hari ini belum termuat dari server. Rumusnya tetap seperti
                                        di samping. Silakan muat ulang halaman untuk melihat benihnya.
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
