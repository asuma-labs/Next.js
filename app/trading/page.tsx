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

// Trading Asuma: simulator edukasi. Semua angka di halaman ini datang dari
// server (init WebSocket, order_book_update, new_trade, endpoint candle).
// Nggak ada harga contoh, candle karangan, atau order book palsu: kalau
// belum ada transaksi, tampilannya kosong apa adanya.

interface Asset {
    id: string;
    name: string;
    symbol: string;
    price: number; // 0 = belum pernah ada transaksi
    change: number;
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
    const [assets, setAssets] = useState<Asset[]>([]);
    const [portfolio, setPortfolio] = useState<PortfolioAsset[]>([]);
    const [balance, setBalance] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [connected, setConnected] = useState(false);
    const [everConnected, setEverConnected] = useState(false);
    const [chartEpoch, setChartEpoch] = useState(0);
    const [hasCandles, setHasCandles] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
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
    const prevSelectedIdRef = useRef<string | null>(null);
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
        };
    }, []);

    // Harga limit awal mengikuti harga terakhir yang nyata; kalau belum ada
    // harga, kosongkan biar user isi sendiri, jangan diisi angka karangan.
    useEffect(() => {
        if (selectedAsset && prevSelectedIdRef.current !== selectedAsset.id) {
            prevSelectedIdRef.current = selectedAsset.id;
            setLimitPrice(selectedAsset.price > 0 ? String(selectedAsset.price) : '');
            setHasCandles((candlesByAssetRef.current[selectedAsset.id] || []).length > 0);
        }
    }, [selectedAsset]);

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
                        const assetsData: Asset[] = Array.isArray(data.assets) ? data.assets : [];
                        setAssets(assetsData);
                        setBalance(data.authenticated ? Number(data.balance ?? 0) : null);
                        setPortfolio(Array.isArray(data.portfolio) ? data.portfolio : []);
                        setLoading(false);

                        const nextDepths: Record<string, Depth> = {};
                        const nextCandles: Record<string, Candle[]> = {};
                        for (const asset of assetsData) {
                            const md = data.marketData?.[asset.id];
                            if (md?.depth) nextDepths[asset.id] = md.depth;
                            const history = Array.isArray(md?.history) ? md.history : [];
                            nextCandles[asset.id] = dedupeCandles(
                                history.map(toCandle).filter(Boolean) as Candle[]
                            );
                        }
                        setDepths(nextDepths);
                        candlesByAssetRef.current = nextCandles;

                        if (Array.isArray(data.openOrders)) {
                            setOpenOrders(data.openOrders.map((o: any) => ({
                                id: String(o.id),
                                assetId: o.assetId,
                                symbol: String(o.assetId || '').toUpperCase(),
                                side: o.side,
                                type: o.type || 'limit',
                                price: Number(o.price || 0),
                                amount: Number(o.amount || 0),
                                filledAmount: Number(o.filledAmount || 0),
                                time: o.createdAt ? new Date(o.createdAt).toLocaleTimeString('id-ID') : '',
                            })));
                        }

                        if (assetsData.length > 0) {
                            const prevId = selectedAssetRef.current?.id;
                            const chosen = assetsData.find((a) => a.id === prevId) || assetsData[0];
                            prevSelectedIdRef.current = null;
                            setSelectedAsset(chosen);
                            setHasCandles((nextCandles[chosen.id] || []).length > 0);
                        }
                        setChartEpoch((e) => e + 1);
                        return;
                    }

                    if (!initReceived) return;

                    if (data.type === 'order_book_update' && data.assetId && data.depth) {
                        setDepths((prev) => ({ ...prev, [data.assetId]: data.depth }));
                        const newPrice = Number(data.depth.lastPrice || 0);
                        if (newPrice > 0) {
                            setAssets((prev) => prev.map((asset) =>
                                asset.id === data.assetId
                                    ? {
                                        ...asset,
                                        price: newPrice,
                                        volume24h: Number(data.depth.volume24h ?? asset.volume24h),
                                        high24h: Math.max(asset.high24h || newPrice, newPrice),
                                        low24h: asset.low24h > 0 ? Math.min(asset.low24h, newPrice) : newPrice,
                                    }
                                    : asset
                            ));
                            const current = selectedAssetRef.current;
                            if (current && current.id === data.assetId) {
                                setPriceDirection(newPrice > current.price ? 'up' : newPrice < current.price ? 'down' : 'neutral');
                                setSelectedAsset((prev) => prev ? {
                                    ...prev,
                                    price: newPrice,
                                    volume24h: Number(data.depth.volume24h ?? prev.volume24h),
                                    high24h: Math.max(prev.high24h || newPrice, newPrice),
                                    low24h: prev.low24h > 0 ? Math.min(prev.low24h, newPrice) : newPrice,
                                } : null);
                            }
                        }
                        return;
                    }

                    if (data.type === 'new_trade' && Array.isArray(data.trades) && data.trades.length > 0) {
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
                        if (data.assetId && lastTrade) {
                            const price = Number(lastTrade.price);
                            setAssets((prev) => prev.map((asset) =>
                                asset.id === data.assetId ? { ...asset, price } : asset
                            ));
                            const current = selectedAssetRef.current;
                            if (current && current.id === data.assetId) {
                                setPriceDirection(price > current.price ? 'up' : price < current.price ? 'down' : 'neutral');
                                setSelectedAsset((prev) => prev ? { ...prev, price } : null);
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
                        if (order && total > 0 && filled < total) {
                            setOpenOrders((prev) => {
                                const rest: OpenOrder = {
                                    id: String(order.id),
                                    assetId: order.assetId,
                                    symbol: String(order.assetId || '').toUpperCase(),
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
                        if (data.order) {
                            const o = data.order;
                            const filled = Number(o.filledAmount || 0);
                            const total = Number(o.amount || 0);
                            const rest: OpenOrder = {
                                id: String(o.id),
                                assetId: o.assetId,
                                symbol: String(o.assetId || '').toUpperCase(),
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
    }, [showMessage]);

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
    }, [selectedAsset?.id, timeframe]);

    // Chart hanya menggambar candle nyata; tanpa data, area chart kosong dan
    // overlay "Belum ada transaksi" yang bicara.
    useEffect(() => {
        if (!chartContainerRef.current) return;

        if (chartRef.current) {
            try { chartRef.current.remove(); } catch { /* abaikan */ }
            chartRef.current = null;
            candleSeriesRef.current = null;
            volumeSeriesRef.current = null;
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
            }
        };
    }, [selectedAsset?.id, timeframe, resolvedTheme, chartEpoch]);

    const handleSelectAsset = (asset: Asset) => {
        if (selectedAsset?.id === asset.id) return;
        setPriceDirection('neutral');
        setSelectedAsset(asset);
        setHasCandles((candlesByAssetRef.current[asset.id] || []).length > 0);
        if (timeframe !== '1m') setTimeframe('1m');
    };

    const handleManualReconnect = () => {
        reconnectAttemptRef.current = 0;
        if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
        connectRef.current?.();
    };

    const holding = selectedAsset
        ? portfolio.find((p) => p.id === selectedAsset.id)?.amount || 0
        : 0;

    const referencePrice = orderType === 'limit'
        ? parseFloat(limitPrice) || 0
        : selectedAsset?.price || 0;
    const amountNum = parseFloat(tradeAmount) || 0;
    const estimatedTotal = amountNum * referencePrice;
    const fee = estimatedTotal * 0.001;
    const buyNeeded = estimatedTotal + fee;

    const validationError = useMemo<string | null>(() => {
        if (!selectedAsset) return null;
        if (tradeAmount !== '' && !(amountNum > 0)) return 'Jumlah harus lebih dari 0.';
        if (orderType === 'limit' && limitPrice !== '' && !(parseFloat(limitPrice) > 0)) return 'Harga limit harus lebih dari 0.';
        if (amountNum > 0 && referencePrice > 0) {
            if (isBuying && balance !== null && buyNeeded > balance) {
                return `Saldo nggak cukup. Butuh sekitar Rp ${Math.ceil(buyNeeded).toLocaleString('id-ID')} termasuk fee, saldo kamu Rp ${balance.toLocaleString('id-ID')}.`;
            }
            if (!isBuying && amountNum > holding) {
                return `Aset nggak cukup. Kamu punya ${holding} ${selectedAsset.symbol}, mau jual ${amountNum}.`;
            }
        }
        if (amountNum > 0 && orderType === 'market' && !(selectedAsset.price > 0)) {
            return 'Belum ada harga transaksi, order market belum bisa jalan. Pakai order limit dulu ya.';
        }
        return null;
    }, [selectedAsset, tradeAmount, amountNum, orderType, limitPrice, referencePrice, isBuying, balance, buyNeeded, holding]);

    const handlePercentClick = (pct: number) => {
        if (!selectedAsset) return;
        if (isBuying) {
            if (balance === null || !(referencePrice > 0)) {
                showMessage('Harga acuan belum ada, isi harga limit dulu ya.', 'error');
                return;
            }
            // Sisakan ruang buat fee 0,1% biar 100% nggak langsung ditolak.
            const maxAmount = balance / (referencePrice * 1.001);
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
        if (!selectedAsset) return;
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
        return price.toLocaleString('id-ID');
    };

    const depth = selectedAsset ? depths[selectedAsset.id] : undefined;
    const asks = [...(depth?.asks || [])].slice(0, 8).reverse();
    const bids = (depth?.bids || []).slice(0, 8);
    const maxDepthAmount = Math.max(0, ...asks.map((a) => a.amount), ...bids.map((b) => b.amount));
    const hasPrice = !!selectedAsset && selectedAsset.price > 0;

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
                            <h1 className="text-lg font-bold flex items-center gap-2">
                                {selectedAsset?.symbol || '—'}/IDR
                                <span className="text-xs font-normal text-[var(--muted)]">{selectedAsset?.name || ''}</span>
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
                        <div className="flex flex-wrap gap-2 mb-4">
                            {assets.length === 0 && (
                                <span className="text-sm text-[var(--muted)]">Belum ada data aset dari server.</span>
                            )}
                            {assets.map((asset) => (
                                <button
                                    key={asset.id}
                                    onClick={() => handleSelectAsset(asset)}
                                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${selectedAsset?.id === asset.id ? 'bg-[#2563EB] text-white' : 'bg-[var(--surface-hover)] text-[var(--muted)] hover:text-[var(--text)]'}`}
                                >
                                    {asset.symbol}
                                    <span className="ml-2 font-normal opacity-80">
                                        {asset.price > 0 ? `Rp ${formatPrice(asset.price)}` : 'belum ada harga'}
                                    </span>
                                </button>
                            ))}
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
                            <div className="flex items-baseline gap-3">
                                <div className={`text-3xl font-bold transition-colors duration-300 ${
                                    priceDirection === 'up' ? 'text-[#0ecb81]' : priceDirection === 'down' ? 'text-[#f6465d]' : 'text-[var(--text)]'
                                }`}>
                                    {hasPrice ? `Rp ${formatPrice(selectedAsset?.price)}` : 'Belum ada harga'}
                                </div>
                                {hasPrice && (
                                    <div className={`flex items-center gap-1 text-sm font-medium ${selectedAsset && selectedAsset.change >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                                        {selectedAsset && selectedAsset.change >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                        {Math.abs(selectedAsset?.change || 0).toFixed(2)}%
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-6 text-xs">
                                <div><span className="text-[var(--muted)] block">Tertinggi 24j</span><span className="font-semibold">{selectedAsset && selectedAsset.high24h > 0 ? `Rp ${formatPrice(selectedAsset.high24h)}` : '—'}</span></div>
                                <div><span className="text-[var(--muted)] block">Terendah 24j</span><span className="font-semibold">{selectedAsset && selectedAsset.low24h > 0 ? `Rp ${formatPrice(selectedAsset.low24h)}` : '—'}</span></div>
                                <div><span className="text-[var(--muted)] block">Volume 24j</span><span className="font-semibold">{selectedAsset && selectedAsset.volume24h > 0 ? (selectedAsset.volume24h / 1000000).toFixed(1) + 'M' : '—'}</span></div>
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
                        <div className="relative">
                            <div ref={chartContainerRef} className="w-full h-[400px] rounded-lg overflow-hidden" />
                            {!hasCandles && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-lg text-center px-4 pointer-events-none">
                                    <p className="text-sm font-medium text-[var(--text)]">Belum ada transaksi</p>
                                    <p className="text-xs text-[var(--muted)] max-w-sm">
                                        Grafik terbentuk dari transaksi nyata antar pengguna. Begitu ada yang
                                        cocok, candle pertamanya muncul di sini.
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
                                        <input type="number" min="0" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} placeholder="Harga yang kamu mau" className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
                                    </div>
                                )}
                                <div>
                                    <label className="text-xs text-[var(--muted)] mb-1 block">
                                        Jumlah {selectedAsset?.symbol}
                                        {!isBuying && selectedAsset ? ` · kamu punya ${holding}` : ''}
                                        {isBuying && balance !== null ? ` · saldo Rp ${balance.toLocaleString('id-ID')}` : ''}
                                    </label>
                                    <input type="number" min="0" value={tradeAmount} onChange={(e) => setTradeAmount(e.target.value)} placeholder="0.00" className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
                                    <div className="flex gap-2 mt-2">
                                        {[25, 50, 75, 100].map((pct) => (
                                            <button key={pct} onClick={() => handlePercentClick(pct)} className="flex-1 py-1 text-xs rounded bg-[var(--surface-hover)] transition-colors">{pct}%</button>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-[var(--surface)] rounded-lg p-3 space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-[var(--muted)]">Estimasi Total</span><span className="font-medium">{referencePrice > 0 ? `Rp ${estimatedTotal.toLocaleString('id-ID')}` : '—'}</span></div>
                                    <div className="flex justify-between"><span className="text-[var(--muted)]">Fee (0,1%)</span><span className="font-medium">{referencePrice > 0 ? `Rp ${fee.toLocaleString('id-ID')}` : '—'}</span></div>
                                    <div className="flex justify-between border-t border-[var(--border)] pt-2">
                                        <span className="text-[var(--muted)]">{isBuying ? 'Total dibayar (termasuk fee)' : 'Total diterima (setelah fee)'}</span>
                                        <span className="font-bold text-[var(--accent-text)]">
                                            {referencePrice > 0 ? `Rp ${(isBuying ? buyNeeded : estimatedTotal - fee).toLocaleString('id-ID')}` : '—'}
                                        </span>
                                    </div>
                                    {orderType === 'market' && (
                                        <p className="text-xs text-[var(--muted)]">
                                            Order market mengambil harga lawan terbaik di order book, jadi total akhirnya
                                            bisa beda dari estimasi ini. Hasil pastinya dari konfirmasi server.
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
                                    disabled={isTrading || !selectedAsset || !connected || !!validationError || !(amountNum > 0)}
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
                            <p className="text-sm text-[var(--muted)] mb-4">Harga dan order book di atas data nyata dari server. Login buat ikut latihan order pakai saldo mainan.</p>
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
                                                            <div className="font-medium">{order.symbol} <span className="text-[var(--muted)] text-xs">Limit</span></div>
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
                        <div className="py-2 px-3 text-lg font-bold text-center border-y border-[var(--border)] bg-[var(--surface)]">
                            <span className={hasPrice ? (selectedAsset && selectedAsset.change >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]') : 'text-[var(--muted)] text-sm'}>
                                {hasPrice ? formatPrice(selectedAsset?.price) : 'Belum ada harga'}
                            </span>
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
                            {lastTrades.filter((t) => t.assetId === selectedAsset?.id).length === 0 ? (
                                <div className="text-center py-4 text-[var(--muted)] text-xs">Belum ada transaksi</div>
                            ) : (
                                lastTrades.filter((t) => t.assetId === selectedAsset?.id).map((trade) => (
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
                                    <span className="text-sm text-[var(--muted)]">Saldo mainan (IDR)</span>
                                    <span className="font-bold">{balance !== null ? `Rp ${balance.toLocaleString('id-ID')}` : '—'}</span>
                                </div>
                                {portfolio.filter((p) => p.amount > 0).map((p) => {
                                    const asset = assets.find((a) => a.id === p.id);
                                    const priceKnown = !!asset && asset.price > 0;
                                    const currentValue = priceKnown ? p.amount * asset.price : null;
                                    const pnlPercent = priceKnown && p.buyPrice > 0 ? ((asset.price - p.buyPrice) / p.buyPrice) * 100 : null;
                                    return (
                                        <div key={p.id} className="flex justify-between items-center p-3 bg-[var(--surface)] rounded-lg">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm">{p.symbol}</span>
                                                    <span className="text-xs text-[var(--muted)]">{p.amount}</span>
                                                </div>
                                                <div className="text-xs font-medium text-[var(--muted)]">
                                                    {pnlPercent !== null
                                                        ? <span className={pnlPercent >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}>{pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}% dari harga beli rata-rata</span>
                                                        : 'belum ada harga pasar'}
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
        </div>
    );
}
