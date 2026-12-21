'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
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
    RefreshCw
} from 'lucide-react';
import { getToken } from '@/lib/auth';
import { useTheme } from 'next-themes';
import { ThemeToggle } from '@/components/ThemeToggle';
import { createChart, CandlestickSeries, HistogramSeries, UTCTimestamp } from 'lightweight-charts';

interface Asset {
    id: string;
    name: string;
    symbol: string;
    price: number;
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
    symbol: string;
    side: 'buy' | 'sell';
    type: 'limit' | 'market';
    price: number;
    amount: number;
    total: number;
    time: string;
}

interface TradeHistory {
    id: string;    price: number;
    amount: number;
    time: string;
    side: 'buy' | 'sell';
}

const MOCK_ASSETS: Asset[] = [
    { id: 'btc', name: 'Bitcoin', symbol: 'BTC', price: 965000, change: 2.4, high24h: 980000, low24h: 930000, volume24h: 2100000000 },
    { id: 'eth', name: 'Ethereum', symbol: 'ETH', price: 45000, change: -1.2, high24h: 46000, low24h: 44000, volume24h: 850000000 },
    { id: 'sbn', name: 'SBN Digital', symbol: 'SBN', price: 1500, change: 0.8, high24h: 1550, low24h: 1480, volume24h: 120000000 },
    { id: 'gauge', name: 'Gauge Token', symbol: 'GAUGE', price: 850, change: -3.5, high24h: 900, low24h: 820, volume24h: 45000000 },
];

const TIMEFRAMES = ['1m', '5m', '15m', '1H', '4H', '1D'];

export default function TradingPage() {
    const router = useRouter();
    const { resolvedTheme } = useTheme();
    const [token, setToken] = useState<string | null>(null);
    const [isGuest, setIsGuest] = useState(false);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [portfolio, setPortfolio] = useState<PortfolioAsset[]>([]);
    const [balance, setBalance] = useState(10000000);
    const [loading, setLoading] = useState(true);
    const [connected, setConnected] = useState(false);
    const [isDemo, setIsDemo] = useState(false);
    const [chartEpoch, setChartEpoch] = useState(0);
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
    const [lastTrades, setLastTrades] = useState<TradeHistory[]>([]);

    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<any>(null);
    const candleSeriesRef = useRef<any>(null);
    const volumeSeriesRef = useRef<any>(null);
    const selectedAssetRef = useRef<Asset | null>(null);
    const candleDataRef = useRef<any[]>([]);
    const hasRealDataRef = useRef<boolean>(false);
    const assetsRef = useRef<Asset[]>([]);
    const isDemoRef = useRef<boolean>(false);
    const reconnectAttemptRef = useRef(0);
    const handshakeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const initTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const connectRef = useRef<(() => void) | null>(null);
    const tradeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const prevSelectedIdRef = useRef<string | null>(null);

    // Status koneksi turunan: data asli / simulasi demo / lagi nyoba nyambung.
    const connectionStatus: 'connected' | 'demo' | 'reconnecting' =
        connected && !isDemo ? 'connected' : isDemo ? 'demo' : 'reconnecting';

    // Pesan toast dengan satu timer bersama, biar pesan lama nggak menimpa yang baru.
    const showMessage = (text: string, type: 'success' | 'error', duration = 4000) => {
        if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
        setMessage({ text, type });
        messageTimerRef.current = setTimeout(() => {
            setMessage(null);
            messageTimerRef.current = null;
        }, duration);
    };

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
        assetsRef.current = assets;
    }, [assets]);

    useEffect(() => {
        isDemoRef.current = isDemo;
    }, [isDemo]);

    // Bersihkan timer toast + timeout trade saat unmount.
    useEffect(() => {
        return () => {
            if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
            if (tradeTimeoutRef.current) clearTimeout(tradeTimeoutRef.current);
        };
    }, []);

    useEffect(() => {
        try {
            const t = getToken();
            if (!t) {
                const mockAssets = MOCK_ASSETS.map((a) => ({ ...a }));
                setIsGuest(true);
                setToken(null);
                isDemoRef.current = true;
                setIsDemo(true);
                setLoading(false);
                setAssets(mockAssets);
                setSelectedAsset(mockAssets[0]);
                return;
            }
            setToken(t);
            setIsGuest(false);
        } catch (err) {
            console.error('Auth error:', err);
            const mockAssets = MOCK_ASSETS.map((a) => ({ ...a }));
            setIsGuest(true);
            isDemoRef.current = true;
            setIsDemo(true);
            setLoading(false);
            setAssets(mockAssets);
            setSelectedAsset(mockAssets[0]);
        }
    }, []);

    useEffect(() => {
        if (selectedAsset && prevSelectedIdRef.current !== selectedAsset.id) {
            prevSelectedIdRef.current = selectedAsset.id;
            setLimitPrice(selectedAsset.price.toString());
        }
    }, [selectedAsset]);

    useEffect(() => {
        if (!token || isGuest) return;

        let cancelled = false;

        // Masuk mode demo: harga simulasi dari MOCK_ASSETS (salinan, konstanta
        // nggak dimutasi). Kalau sudah demo, jangan reset apa-apa biar simulasi
        // dan chart yang lagi jalan nggak lompat tiap reconnect gagal.
        function enterDemoMode() {
            if (cancelled) return;
            setLoading(false);
            if (isDemoRef.current) return;
            isDemoRef.current = true;
            setIsDemo(true);
            const mockAssets = MOCK_ASSETS.map((a) => ({ ...a }));
            setAssets(mockAssets);
            const prevId = selectedAssetRef.current?.id;
            const chosen = mockAssets.find((a) => a.id === prevId) || mockAssets[0];
            setSelectedAsset(chosen);
            candleDataRef.current = [];
            hasRealDataRef.current = false;
            setPriceDirection('neutral');
            setChartEpoch((e) => e + 1);
        }

        // Backoff reconnect: 3s, 6s, 12s, 24s, maks 30s. Counter direset
        // saat init diterima atau user klik "Coba sambung lagi".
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

            // Tutup socket lama (mis. reconnect manual saat socket lagi
            // connecting) tanpa memicu handler-nya, biar nggak dobel.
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
                ws = new WebSocket(`wss://api.asuma.my.id?token=${token}`);
            } catch (err) {
                console.error('WebSocket connection error:', err);
                enterDemoMode();
                scheduleReconnect();
                return;
            }
            wsRef.current = ws;

            let opened = false;
            let initReceived = false;
            let failureHandled = false;

            // Satu pintu kegagalan: timeout handshake/init, close, error.
            // Gagal sebelum init -> mode demo. Putus setelah init -> data
            // terakhir dipertahankan, status "Menyambung ulang".
            const handleFailure = () => {
                if (failureHandled) return;
                failureHandled = true;
                if (handshakeTimeoutRef.current) clearTimeout(handshakeTimeoutRef.current);
                if (initTimeoutRef.current) clearTimeout(initTimeoutRef.current);
                if (wsRef.current === ws) wsRef.current = null;
                setConnected(false);
                if (cancelled) return;
                if (tradeTimeoutRef.current) {
                    clearTradeTimeout();
                    setIsTrading(false);
                    showMessage('Koneksi terputus, order belum tentu terkirim. Cek riwayat dulu sebelum coba lagi.', 'error', 5000);
                }
                if (!initReceived) enterDemoMode();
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

            // Handshake nggak kelar dalam 6 detik -> anggap gagal, masuk demo.
            handshakeTimeoutRef.current = setTimeout(() => {
                if (!opened) abortSocket();
            }, 6000);

            ws.onopen = () => {
                opened = true;
                if (handshakeTimeoutRef.current) clearTimeout(handshakeTimeoutRef.current);
                // Socket kebuka tapi init nggak datang-datang juga dianggap gagal.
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
                        isDemoRef.current = false;
                        setIsDemo(false);
                        setConnected(true);
                        const assetsData: Asset[] = data.assets || [];
                        setAssets(assetsData);
                        setBalance(data.balance || 0);
                        setPortfolio(data.portfolio || []);
                        setLoading(false);

                        if (assetsData.length > 0) {
                            const prevId = selectedAssetRef.current?.id;
                            const chosen = assetsData.find((a) => a.id === prevId) || assetsData[0];
                            setSelectedAsset(chosen);

                            const history = data.marketData?.[chosen.id]?.history;
                            if (history && history.length > 0) {
                                candleDataRef.current = history.map((h: any) => ({
                                    time: h.time as UTCTimestamp,
                                    open: h.open || h.value || 0,
                                    high: h.high || h.value || 0,
                                    low: h.low || h.value || 0,
                                    close: h.close || h.value || 0,
                                }));
                                hasRealDataRef.current = true;
                            } else {
                                candleDataRef.current = [];
                                hasRealDataRef.current = false;
                            }
                        } else {
                            candleDataRef.current = [];
                            hasRealDataRef.current = false;
                        }
                        // Paksa chart gambar ulang pakai data asli, walau aset
                        // dan timeframe-nya sama kayak pas mode demo.
                        setChartEpoch((e) => e + 1);
                        return;
                    }

                    // Pesan lain baru bermakna setelah init diterima.
                    if (!initReceived) return;

                    if (data.type === 'order_book_update') {
                        if (data.assetId && data.depth) {
                            const newPrice = data.depth.lastPrice;
                            if (newPrice) {
                                setAssets(prev => prev.map(asset =>
                                    asset.id === data.assetId
                                        ? { ...asset, price: newPrice, volume24h: data.depth.volume24h || asset.volume24h, high24h: Math.max(asset.high24h || newPrice, newPrice), low24h: Math.min(asset.low24h || newPrice, newPrice) }
                                        : asset
                                ));

                                const currentSelected = selectedAssetRef.current;
                                if (currentSelected && currentSelected.id === data.assetId) {
                                    setPriceDirection(newPrice > currentSelected.price ? 'up' : newPrice < currentSelected.price ? 'down' : 'neutral');
                                    setSelectedAsset(prev => prev ? {
                                        ...prev,
                                        price: newPrice,
                                        volume24h: data.depth.volume24h || prev.volume24h,
                                        high24h: Math.max(prev.high24h || newPrice, newPrice),
                                        low24h: Math.min(prev.low24h || newPrice, newPrice),
                                    } : null);
                                }
                            }
                        }
                    }

                    if (data.type === 'new_trade') {
                        if (data.trades && data.trades.length > 0) {
                            const newTrades: TradeHistory[] = data.trades.map((t: any) => ({
                                id: t.id || Math.random().toString(36).substr(2, 9),
                                price: t.price,
                                amount: t.amount,
                                time: new Date(t.timestamp || Date.now()).toLocaleTimeString('id-ID'),
                                side: t.takerSide,
                            }));
                            setLastTrades(prev => [...newTrades, ...prev].slice(0, 15));

                            const lastTrade = data.trades[data.trades.length - 1];
                            if (data.assetId && lastTrade) {
                                setAssets(prev => prev.map(asset =>
                                    asset.id === data.assetId
                                        ? { ...asset, price: lastTrade.price }
                                        : asset
                                ));

                                const currentSelected = selectedAssetRef.current;
                                if (currentSelected && currentSelected.id === data.assetId) {
                                    setPriceDirection(lastTrade.price > currentSelected.price ? 'up' : lastTrade.price < currentSelected.price ? 'down' : 'neutral');
                                    setSelectedAsset(prev => prev ? { ...prev, price: lastTrade.price } : null);
                                }
                            }
                        }
                    }

                    if (data.type === 'trade_executed') {
                        clearTradeTimeout();
                        setIsTrading(false);
                        showMessage(`Order ${data.trade?.takerSide === 'buy' ? 'beli' : 'jual'} berhasil dieksekusi!`, 'success');
                        if (data.portfolio) setPortfolio(data.portfolio);
                        if (data.balance !== undefined) setBalance(data.balance);
                    }

                    if (data.type === 'order_placed') {
                        clearTradeTimeout();
                        setIsTrading(false);
                        if (data.order) {
                            const newOrder: OpenOrder = {
                                id: data.order.id,
                                symbol: (data.order.assetId || '').toUpperCase(),
                                side: data.order.side,
                                type: data.order.type,
                                price: data.order.price,
                                amount: data.order.amount,
                                total: data.order.price * data.order.amount,
                                time: new Date(data.order.createdAt || Date.now()).toLocaleTimeString('id-ID'),
                            };
                            setOpenOrders(prev => [newOrder, ...prev]);
                        }
                        showMessage('Order limit berhasil dibuat', 'success');
                    }

                    if (data.type === 'trade_error') {
                        clearTradeTimeout();
                        setIsTrading(false);
                        showMessage(data.error || 'Trading gagal', 'error');
                    }
                } catch (err) {
                    console.error('Parse error:', err);
                }
            };

            ws.onclose = () => {
                handleFailure();
            };

            ws.onerror = () => {
                try {
                    ws.close();
                } catch {
                    handleFailure();
                }
            };
        }

        connectRef.current = connectWebSocket;
        connectWebSocket();

        return () => {
            cancelled = true;
            if (connectRef.current === connectWebSocket) connectRef.current = null;
            if (reconnectTimeout.current) {
                clearTimeout(reconnectTimeout.current);
                reconnectTimeout.current = null;
            }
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
    }, [token, isGuest]);

    // Simulasi harga mode demo/tamu: random walk kecil tiap ~2 detik biar
    // halaman terasa hidup. Berhenti sendiri begitu data asli masuk.
    useEffect(() => {
        if (!isDemo && !isGuest) return;
        const interval = setInterval(() => {
            // Init bisa masuk di antara tick; jangan timpa data asli.
            if (!isDemoRef.current && !isGuest) return;
            const current = assetsRef.current;
            if (current.length === 0) return;
            const selectedId = selectedAssetRef.current?.id;
            let direction: 'up' | 'down' | 'neutral' | null = null;
            const next = current.map((asset) => {
                const pct = (Math.random() - 0.5) * 0.003; // ±0,15%
                const price = Math.max(1, Math.round(asset.price * (1 + pct)));
                if (asset.id === selectedId) {
                    direction = price > asset.price ? 'up' : price < asset.price ? 'down' : 'neutral';
                }
                return {
                    ...asset,
                    price,
                    change: Math.round((asset.change + pct * 100) * 100) / 100,
                    high24h: Math.max(asset.high24h, price),
                    low24h: Math.min(asset.low24h, price),
                    volume24h: asset.volume24h + Math.round(asset.volume24h * Math.random() * 0.001),
                };
            });
            assetsRef.current = next;
            setAssets(next);
            const selected = next.find((a) => a.id === selectedId);
            if (selected) setSelectedAsset(selected);
            if (direction) setPriceDirection(direction);
        }, 2000);
        return () => clearInterval(interval);
    }, [isDemo, isGuest]);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        if (chartRef.current) {
            try {
                chartRef.current.remove();
            } catch (err) {
                console.error('Chart remove error:', err);
            }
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

        chart.priceScale('volume').applyOptions({
            scaleMargins: { top: 0.8, bottom: 0 },
        });
        volumeSeriesRef.current = volumeSeries;

        if (candleDataRef.current.length > 0) {
            try {
                candleSeries.setData(candleDataRef.current);
            } catch (err) {
                console.error('Set candle data error:', err);
            }
        } else {
            const now = new Date();
            const mockCandles: any[] = [];
            const mockVolumes: any[] = [];
            let currentPrice = selectedAsset?.price || 965000;

            for (let i = 50; i >= 0; i--) {
                const time = Math.floor((now.getTime() - i * 60000) / 1000) as UTCTimestamp;
                const open = currentPrice;
                const volatility = currentPrice * 0.005;
                const close = open + (Math.random() - 0.5) * volatility;
                const high = Math.max(open, close) + Math.random() * volatility * 0.5;
                const low = Math.min(open, close) - Math.random() * volatility * 0.5;
                const volume = Math.random() * 100;

                mockCandles.push({ time, open, high, low, close });
                mockVolumes.push({
                    time,
                    value: volume,
                    color: close >= open ? 'rgba(14, 203, 129, 0.5)' : 'rgba(246, 70, 93, 0.5)',
                });
                currentPrice = close;
            }

            candleDataRef.current = mockCandles;
            try {
                candleSeries.setData(mockCandles);
                volumeSeries.setData(mockVolumes);
            } catch (err) {
                console.error('Set mock data error:', err);
            }
        }

        chart.timeScale().fitContent();

        const handleResize = () => {
            if (chartContainerRef.current && chartRef.current) {
                try {
                    chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
                } catch (err) {
                    console.error('Resize error:', err);                }
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (chartRef.current) {
                try {
                    chartRef.current.remove();
                } catch (err) {
                    console.error('Cleanup remove error:', err);
                }
                chartRef.current = null;
                candleSeriesRef.current = null;
                volumeSeriesRef.current = null;
            }
        };
    }, [selectedAsset?.id, timeframe, resolvedTheme, chartEpoch]);

    useEffect(() => {
        if (!candleSeriesRef.current || !volumeSeriesRef.current || !selectedAsset) return;

        const updateData = (price: number) => {
            const candles = candleDataRef.current;
            if (!candles || candles.length === 0) return;

            const lastCandle = candles[candles.length - 1];
            const now = Math.floor(Date.now() / 1000) as UTCTimestamp;
            const lastTime = lastCandle.time as number;

            const updatedCandle = {
                ...lastCandle,
                close: price,
                high: Math.max(lastCandle.high, price),
                low: Math.min(lastCandle.low, price),
            };

            try {
                if (now - lastTime > 60) {
                    const newCandle = { time: now, open: price, high: price, low: price, close: price };
                    candles.push(newCandle);
                    if (candles.length > 100) candles.shift();
                    candleSeriesRef.current?.update(newCandle);
                    volumeSeriesRef.current?.update({
                        time: now,
                        value: Math.random() * 100,
                        color: price >= newCandle.open ? 'rgba(14, 203, 129, 0.5)' : 'rgba(246, 70, 93, 0.5)',
                    });                } else {
                    candles[candles.length - 1] = updatedCandle;
                    candleSeriesRef.current?.update(updatedCandle);
                }
            } catch (err) {
                console.error('Chart update error:', err);
            }
        };

        updateData(selectedAsset.price);
    }, [selectedAsset?.price]);

    const handleSelectAsset = (asset: Asset) => {
        if (selectedAsset?.id === asset.id) return;
        // Reset candle sebelum chart effect jalan, biar chart digambar dari
        // harga aset yang baru dipilih, bukan sisa aset sebelumnya.
        candleDataRef.current = [];
        hasRealDataRef.current = false;
        setPriceDirection('neutral');
        setSelectedAsset(asset);
    };

    const handleTimeframeChange = (tf: string) => {
        if (tf === timeframe) return;
        if (isDemo || isGuest) {
            candleDataRef.current = [];
            hasRealDataRef.current = false;
        }
        setTimeframe(tf);
    };

    const handleManualReconnect = () => {
        reconnectAttemptRef.current = 0;
        if (reconnectTimeout.current) {
            clearTimeout(reconnectTimeout.current);
            reconnectTimeout.current = null;
        }
        connectRef.current?.();
    };

    const handlePercentClick = (pct: number) => {
        if (!selectedAsset) return;
        if (isBuying) {
            const maxAmount = balance / selectedAsset.price;
            setTradeAmount((maxAmount * (pct / 100)).toFixed(6));
        } else {
            const holding = portfolio.find(p => p.id === selectedAsset.id)?.amount || 0;
            setTradeAmount((holding * (pct / 100)).toFixed(6));
        }
    };

    const handleTrade = () => {
        if (isGuest) {
            showMessage('Login terlebih dahulu untuk trading', 'error');
            return;
        }
        if (isDemo) {
            showMessage('Mode demo, order nggak dieksekusi.', 'error');
            return;
        }
        if (!selectedAsset || !tradeAmount) {
            showMessage('Pilih aset dan masukkan jumlah', 'error');
            return;
        }
        const amount = parseFloat(tradeAmount);
        if (isNaN(amount) || amount <= 0) {
            showMessage('Masukkan jumlah yang valid', 'error');
            return;
        }
        if (orderType === 'limit' && (!limitPrice || parseFloat(limitPrice) <= 0)) {
            showMessage('Masukkan harga limit yang valid', 'error');
            return;
        }

        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) {
            showMessage('Koneksi lagi nggak nyambung, order belum terkirim.', 'error');
            return;
        }

        const tradeMessage = {
            action: 'trade',
            assetId: selectedAsset.id,
            side: isBuying ? 'buy' : 'sell',
            type: orderType,
            price: orderType === 'limit' ? parseFloat(limitPrice) : undefined,
            amount: amount,
        };

        try {
            ws.send(JSON.stringify(tradeMessage));
        } catch (err) {
            console.error('Send trade error:', err);
            showMessage('Gagal mengirim order', 'error');
            return;
        }

        // Terkirim: baru kosongkan jumlah dan pasang timeout respons 15 detik.
        // Timeout dibersihkan saat trade_executed/order_placed/trade_error
        // diterima, jadi nggak akan menimpa hasil yang sudah datang.
        setTradeAmount('');
        setIsTrading(true);
        clearTradeTimeout();
        tradeTimeoutRef.current = setTimeout(() => {
            tradeTimeoutRef.current = null;
            setIsTrading(false);
            showMessage('Request timeout. Periksa koneksi atau coba lagi.', 'error', 5000);
        }, 15000);
    };

    const cancelOrder = (id: string) => {
        setOpenOrders(prev => prev.filter(o => o.id !== id));
        showMessage('Order berhasil dibatalkan', 'success');
    };

    const estimatedTotal = useMemo(() => {
        const amt = parseFloat(tradeAmount) || 0;
        const prc = orderType === 'limit' ? (parseFloat(limitPrice) || 0) : (selectedAsset?.price || 0);
        return amt * prc;
    }, [tradeAmount, limitPrice, selectedAsset?.price, orderType]);

    const fee = estimatedTotal * 0.001;

    const getAssetColor = (id: string | undefined) => {
        switch (id) {
            case 'btc': return 'text-orange-500';
            case 'eth': return 'text-[var(--accent-text)]';
            case 'sbn': return 'text-emerald-500';
            case 'gauge': return 'text-[var(--accent-text)]';
            default: return 'text-[var(--muted)]';
        }
    };

    const formatPrice = (price: number | undefined): string => {
        if (price === undefined || price === null || isNaN(price)) return '0';
        return price.toLocaleString('id-ID');
    };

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
                <div className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
                    message.type === 'success' ? 'bg-[#0ecb81] text-white' : 'bg-[#f6465d] text-white'
                }`}>
                    {message.text}
                </div>            )}

            <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between sticky top-0 z-30">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="flex items-center text-[var(--muted)] hover:text-[var(--text)] transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-lg ${getAssetColor(selectedAsset?.id)} bg-[var(--surface-hover)]`}>
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold flex items-center gap-2">
                                {selectedAsset?.symbol || 'BTC'}/IDR
                                <span className="text-xs font-normal text-[var(--muted)]">{selectedAsset?.name || 'Bitcoin'}</span>
                            </h1>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3 sm:gap-4">
                    <ThemeToggle />
                    <div className="flex items-center gap-2 text-sm">
                        <span className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : connectionStatus === 'demo' ? 'bg-amber-500' : 'bg-[var(--muted)] animate-pulse'}`} />
                        <span className={connectionStatus === 'demo' ? 'text-amber-500 font-medium' : 'text-[var(--muted)]'}>
                            {connectionStatus === 'connected' ? 'Terhubung' : connectionStatus === 'demo' ? 'Mode demo' : 'Menyambung ulang'}
                        </span>
                    </div>
                    {isGuest && (
                        <button onClick={() => router.push('/login')} className="px-4 py-2 bg-[#2563EB] text-white text-sm font-semibold rounded-lg hover:bg-[#1D4ED8] transition-colors flex items-center gap-2">
                            <LogIn className="w-4 h-4" /> Login
                        </button>
                    )}
                </div>
            </div>

            {isDemo && !isGuest && (
                <div className="max-w-[1600px] mx-auto px-4 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
                        <p className="flex items-center gap-2 text-sm text-[var(--text)]">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                            Mode demo — server trading lagi nggak nyambung, ini harga simulasi.
                        </p>
                        <button onClick={handleManualReconnect} className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]">
                            <RefreshCw className="w-3.5 h-3.5" /> Coba sambung lagi
                        </button>
                    </div>
                </div>
            )}

            <div className="max-w-[1600px] mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-9 space-y-4">
                    <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] p-4">
                        <div className="flex flex-wrap gap-2 mb-4">
                            {assets.map((asset) => (
                                <button
                                    key={asset.id}
                                    onClick={() => handleSelectAsset(asset)}
                                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${selectedAsset?.id === asset.id ? 'bg-[#2563EB] text-white' : 'bg-[var(--surface-hover)] text-[var(--muted)] hover:text-[var(--text)]'}`}
                                >
                                    {asset.symbol}
                                    <span className="ml-2 font-normal opacity-80">Rp {formatPrice(asset.price)}</span>
                                </button>
                            ))}
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
                            <div className="flex items-baseline gap-3">
                                <div className={`text-3xl font-bold transition-colors duration-300 ${
                                    priceDirection === 'up' ? 'text-[#0ecb81]' : priceDirection === 'down' ? 'text-[#f6465d]' : 'text-[var(--text)]'
                                }`}>
                                    Rp {formatPrice(selectedAsset?.price)}
                                </div>
                                <div className={`flex items-center gap-1 text-sm font-medium ${selectedAsset && selectedAsset.change >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                                    {selectedAsset && selectedAsset.change >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                    {Math.abs(selectedAsset?.change || 0).toFixed(2)}%
                                </div>
                            </div>
                            <div className="flex gap-6 text-xs">
                                <div><span className="text-[var(--muted)] block">Tertinggi 24j</span><span className="font-semibold">Rp {formatPrice(selectedAsset?.high24h)}</span></div>                                <div><span className="text-[var(--muted)] block">Terendah 24j</span><span className="font-semibold">Rp {formatPrice(selectedAsset?.low24h)}</span></div>
                                <div><span className="text-[var(--muted)] block">Volume 24j</span><span className="font-semibold">{selectedAsset ? (selectedAsset.volume24h / 1000000).toFixed(1) + 'M' : '0'}</span></div>
                            </div>
                            <div className="flex bg-[var(--surface-hover)] rounded-lg p-1">
                                {TIMEFRAMES.map((tf) => (
                                    <button
                                        key={tf}
                                        onClick={() => handleTimeframeChange(tf)}
                                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                                            timeframe === tf ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'
                                        }`}
                                    >
                                        {tf}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div ref={chartContainerRef} className="w-full h-[400px] rounded-lg overflow-hidden" />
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
                                        <input type="number" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
                                    </div>
                                )}
                                <div>
                                    <label className="text-xs text-[var(--muted)] mb-1 block">Jumlah {selectedAsset?.symbol}</label>
                                    <input type="number" value={tradeAmount} onChange={(e) => setTradeAmount(e.target.value)} placeholder="0.00" className="w-full px-4 py-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
                                    <div className="flex gap-2 mt-2">
                                        {[25, 50, 75, 100].map((pct) => (
                                            <button key={pct} onClick={() => handlePercentClick(pct)} className="flex-1 py-1 text-xs rounded bg-[var(--surface-hover)] hover:bg-[var(--surface-hover)] transition-colors">{pct}%</button>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-[var(--surface)] rounded-lg p-3 space-y-2 text-sm">                                    <div className="flex justify-between"><span className="text-[var(--muted)]">Estimasi Total</span><span className="font-medium">Rp {estimatedTotal.toLocaleString('id-ID')}</span></div>
                                    <div className="flex justify-between"><span className="text-[var(--muted)]">Fee (0.1%)</span><span className="font-medium">Rp {fee.toLocaleString('id-ID')}</span></div>
                                    <div className="flex justify-between border-t border-[var(--border)] pt-2">
                                        <span className="text-[var(--muted)]">{isBuying ? 'Diterima' : 'Total Diterima (IDR)'}</span>
                                        <span className="font-bold text-[var(--accent-text)]">
                                            {isBuying ? `${(parseFloat(tradeAmount) || 0).toFixed(6)} ${selectedAsset?.symbol}` : `Rp ${(estimatedTotal - fee).toLocaleString('id-ID')}`}
                                        </span>
                                    </div>
                                </div>

                                <button onClick={handleTrade} disabled={isTrading || !selectedAsset} className={`w-full py-3.5 rounded-lg font-bold text-white transition-all disabled:opacity-50 ${isBuying ? 'bg-[#0ecb81] hover:bg-[#0ecb81]/90' : 'bg-[#f6465d] hover:bg-[#f6465d]/90'}`}>
                                    {isTrading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : `Konfirmasi ${isBuying ? 'Pembelian' : 'Penjualan'}`}
                                </button>
                            </div>
                        </div>
                    )}

                    {isGuest && (
                        <div className="bg-[#2563EB]/10 border border-[#2563EB] rounded-xl p-6 text-center">
                            <p className="text-[var(--accent-text)] font-bold mb-2">Mode Tamu Aktif</p>
                            <p className="text-sm text-[var(--muted)] mb-4">Login untuk mengakses fitur trading, portofolio, dan riwayat transaksi.</p>
                            <button onClick={() => router.push('/login')} className="px-6 py-2.5 bg-[#2563EB] text-white font-semibold rounded-lg hover:bg-[#1D4ED8] transition-colors inline-flex items-center gap-2">
                                <LogIn className="w-4 h-4" /> Login Sekarang
                            </button>
                        </div>
                    )}

                    {!isGuest && (
                        <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] overflow-hidden">
                            <div className="flex border-b border-[var(--border)]">
                                <button onClick={() => setActiveTab('open')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'open' ? 'text-[var(--accent-text)] border-b-2 border-[#2563EB]' : 'text-[var(--muted)]'}`}>Order Terbuka ({openOrders.length})</button>
                                <button onClick={() => setActiveTab('history')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'history' ? 'text-[var(--accent-text)] border-b-2 border-[#2563EB]' : 'text-[var(--muted)]'}`}>Riwayat Transaksi</button>
                            </div>
                            <div className="p-4">
                                {activeTab === 'open' && (
                                    openOrders.length === 0 ? (
                                        <div className="text-center py-8 text-[var(--muted)] text-sm">Tidak ada order terbuka</div>
                                    ) : (
                                        <div className="space-y-2">
                                            {openOrders.map((order) => (
                                                <div key={order.id} className="flex items-center justify-between p-3 bg-[var(--surface)] rounded-lg text-sm">
                                                    <div className="flex items-center gap-3">
                                                        <span className={`font-bold px-2 py-0.5 rounded text-xs ${order.side === 'buy' ? 'bg-[#0ecb81]/10 text-[#0ecb81]' : 'bg-[#f6465d]/10 text-[#f6465d]'}`}>
                                                            {order.side === 'buy' ? 'BUY' : 'SELL'}
                                                        </span>
                                                        <div>
                                                            <div className="font-medium">{order.symbol} <span className="text-[var(--muted)] text-xs">Limit</span></div>
                                                            <div className="text-xs text-[var(--muted)]">{order.time}</div>
                                                        </div>
                                                    </div>                                                    <div className="text-right">
                                                        <div className="font-medium">{order.amount} @ Rp {order.price.toLocaleString('id-ID')}</div>
                                                        <div className="text-xs text-[var(--muted)]">Total: Rp {order.total.toLocaleString('id-ID')}</div>
                                                    </div>
                                                    <button onClick={() => cancelOrder(order.id)} className="p-2 text-[var(--muted)] hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}
                                {activeTab === 'history' && (
                                    <div className="text-center py-8 text-[var(--muted)] text-sm">Riwayat transaksi akan muncul di sini</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-3 space-y-4">
                    <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] overflow-hidden">
                        <div className="p-3 border-b border-[var(--border)] flex justify-between text-xs font-semibold text-[var(--muted)]">
                            <span>Harga</span><span>Jumlah</span>
                        </div>
                        <div className="max-h-[180px] overflow-y-auto">
                            {Array.from({ length: 8 }).map((_, i) => {
                                const basePrice = selectedAsset?.price || 0;
                                const price = basePrice + (i + 1) * basePrice * 0.001;
                                return (
                                    <div key={`ask- ${i}`} className="flex justify-between px-3 py-1 text-xs hover:bg-[var(--surface-hover)] cursor-pointer relative">
                                        <div className="absolute right-0 top-0 bottom-0 bg-[#f6465d]/10" style={{ width: `${Math.random() * 60 + 10}%` }} />
                                        <span className="text-[#f6465d] relative z-10">{formatPrice(price)}</span>
                                        <span className="text-[var(--muted)] relative z-10">{(Math.random() * 2).toFixed(4)}</span>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="py-2 px-3 text-lg font-bold text-center border-y border-[var(--border)] bg-[var(--surface)]">
                            <span className={selectedAsset && selectedAsset.change >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}>
                                {formatPrice(selectedAsset?.price)}
                            </span>
                        </div>
                        <div className="max-h-[180px] overflow-y-auto">
                            {Array.from({ length: 8 }).map((_, i) => {
                                const basePrice = selectedAsset?.price || 0;
                                const price = basePrice - (i + 1) * basePrice * 0.001;
                                return (
                                    <div key={`bid- ${i}`} className="flex justify-between px-3 py-1 text-xs hover:bg-[var(--surface-hover)] cursor-pointer relative">
                                        <div className="absolute right-0 top-0 bottom-0 bg-[#0ecb81]/10" style={{ width: `${Math.random() * 60 + 10}%` }} />
                                        <span className="text-[#0ecb81] relative z-10">{formatPrice(price)}</span>
                                        <span className="text-[var(--muted)] relative z-10">{(Math.random() * 2).toFixed(4)}</span>                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-[var(--surface)] rounded-xl border border-[var(--border)] overflow-hidden">
                        <div className="p-3 border-b border-[var(--border)] text-xs font-semibold text-[var(--muted)] flex items-center gap-2">
                            <Activity className="w-3 h-3" /> Transaksi Terakhir
                        </div>
                        <div className="max-h-[200px] overflow-y-auto">
                            {lastTrades.length === 0 ? (
                                <div className="text-center py-4 text-[var(--muted)] text-xs">Belum ada transaksi</div>
                            ) : (
                                lastTrades.map((trade) => (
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
                                    <span className="text-sm text-[var(--muted)]">Saldo IDR</span>
                                    <span className="font-bold">Rp {balance.toLocaleString('id-ID')}</span>
                                </div>
                                {portfolio.filter((p) => p.amount > 0).map((p) => {
                                    const asset = assets.find((a) => a.id === p.id);
                                    if (!asset) return null;
                                    const currentValue = p.amount * asset.price;
                                    const pnl = currentValue - (p.amount * p.buyPrice);
                                    const pnlPercent = p.buyPrice > 0 ? ((asset.price - p.buyPrice) / p.buyPrice) * 100 : 0;
                                    return (
                                        <div key={p.id} className="flex justify-between items-center p-3 bg-[var(--surface)] rounded-lg">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm">{p.symbol}</span>
                                                    <span className="text-xs text-[var(--muted)]">{p.amount.toFixed(4)}</span>
                                                </div>
                                                <div className={`text-xs font-medium ${pnl >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                                                    {pnl >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}% (Rp {pnl.toLocaleString('id-ID')})
                                                </div>
                                            </div>                                            <span className="font-medium text-sm">Rp {currentValue.toLocaleString('id-ID')}</span>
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
