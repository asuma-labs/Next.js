'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Server,
  Wifi,
  Database,
  RefreshCw,
  ArrowLeft,
  HardDrive
} from 'lucide-react';

interface StatusData {
  system: {
    status: string;
    uptime: string;
    platform: string;
    cpu_cores: number;
    cpu_model: string;
    memory_total_gb: string;
    memory_used_gb: string;
    memory_percent: number;
  };
  endpoints: Record<string, {
    status: string;
    http_code?: number;
    latency_ms?: number;
    error?: string;
    note?: string;
  }>;
  sqlite: Record<string, {
    status: string;
    size: string;
    error?: string;
  }>;
  json_files: Record<string, {
    status: string;
    size: string;
  }>;
  meta: {
    overall: string;
    bot_name: string;
    server_name: string;
    stats: {
      total: number;
      operational: number;
      degraded: number;
      down: number;
    };
  };
  checked_at: string;
  server_uptime: number;
}

export default function StatusPage() {
  const [statusData, setStatusData] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDown, setIsDown] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStatus = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('https://api.asuma.my.id/api/status', {
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      const data = await res.json();
      setStatusData(data);
      setLastUpdated(new Date());
      setError(null);
      setIsDown(false);
    } catch (err) {
      setIsDown(true);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'text-green-500';
      case 'degraded': return 'text-yellow-500';
      case 'down': return 'text-red-500';
      case 'not_found': return 'text-yellow-500';
      default: return 'text-[var(--muted)]';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-500/10 border-green-500/20';
      case 'degraded': return 'bg-yellow-500/10 border-yellow-500/20';
      case 'down': return 'bg-red-500/10 border-red-500/20';
      case 'not_found': return 'bg-yellow-500/10 border-yellow-500/20';
      default: return 'bg-[var(--surface-hover)] border-[var(--border)]';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational': return <CheckCircle className="w-5 h-5" />;
      case 'degraded': return <AlertCircle className="w-5 h-5" />;
      case 'down': return <XCircle className="w-5 h-5" />;
      case 'not_found': return <AlertCircle className="w-5 h-5" />;
      default: return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'operational': return 'Beroperasi';
      case 'degraded': return 'Terganggu';
      case 'down': return 'Tidak Aktif';
      case 'not_found': return 'Tidak Ditemukan';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="bg-[var(--bg)] min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--border)] border-t-white" />
      </div>
    );
  }

  if (isDown || !statusData) {
    return (
      <div className="bg-[var(--bg)] min-h-screen text-[var(--text)] p-6 pt-24 flex flex-col items-center">
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
        </div>

        <div className="w-full max-w-2xl mx-auto relative z-10 flex flex-col items-center text-center gap-6">
          <Link href="/" className="self-start inline-flex items-center text-[var(--muted)] hover:text-[var(--text)] transition-colors font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Beranda
          </Link>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400 text-sm font-medium">
            <XCircle className="w-4 h-4" />
            Layanan Terganggu
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight">Server API Tidak Terjangkau</h1>

          <p className="text-[var(--muted)] max-w-md leading-relaxed">
            Tidak dapat terhubung ke <span className="font-mono">api.asuma.my.id</span>. Server mungkin sedang tidak aktif, dalam proses restart, atau tidak dapat dijangkau.
          </p>

          {error && (
            <p className="text-xs font-mono text-red-500 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg max-w-md break-all">
              {error}
            </p>
          )}

          <button
            onClick={fetchStatus}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2563EB] text-white font-medium rounded-xl disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Memeriksa...' : 'Coba Lagi'}
          </button>

          <p className="text-xs text-[var(--muted)]">
            Percobaan terakhir: {lastUpdated.toLocaleString('id-ID')} · Pemeriksaan otomatis setiap 60 detik
          </p>
        </div>
      </div>
    );
  }

  const { system, endpoints, sqlite, json_files, meta } = statusData;

  return (
    <div className="bg-[var(--bg)] min-h-screen text-[var(--text)] transition-colors duration-300 p-6 pt-24 pb-24 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
      </div>

      <div className="w-full max-w-4xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link href="/" className="inline-flex items-center text-[var(--muted)] hover:text-[var(--text)] transition-colors mb-8 font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Beranda
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center space-y-4 mb-12"
        >
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium${
            meta.overall === 'operational' 
              ? 'bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400'
              : meta.overall === 'degraded'
              ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600 dark:text-yellow-400'
              : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
          }`}>
            {meta.overall === 'operational' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {meta.overall === 'operational' ? 'Semua Layanan Beroperasi' : 
             meta.overall === 'degraded' ? 'Sebagian Layanan Terganggu' : 'Layanan Terganggu'}
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent">
            Status Layanan
          </h1>
          <p className="text-[var(--muted)] max-w-2xl mx-auto text-lg leading-relaxed">
            Kondisi layanan Asuma, diperbarui setiap 60 detik.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 px-2"
        >
          <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
            <Clock className="w-4 h-4" />
            Terakhir diperbarui: {lastUpdated.toLocaleString('id-ID')}
          </div>
          <button
            onClick={fetchStatus}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface-hover)] text-[var(--muted)] hover:bg-[var(--surface-hover)] transition-colors text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Memperbarui...' : 'Perbarui'}
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="grid grid-cols-3 gap-4 mb-8"
        >
          <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/20 text-center">
            <p className="text-2xl font-bold text-green-500">{meta.stats.operational}</p>
            <p className="text-xs text-[var(--muted)]">Beroperasi</p>
          </div>
          <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 text-center">
            <p className="text-2xl font-bold text-yellow-500">{meta.stats.degraded}</p>
            <p className="text-xs text-[var(--muted)]">Terganggu</p>
          </div>
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-center">
            <p className="text-2xl font-bold text-red-500">{meta.stats.down}</p>
            <p className="text-xs text-[var(--muted)]">Tidak Aktif</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm mb-4"
        >
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Server className="w-4 h-4" />
            Sumber Daya Sistem
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-[var(--muted)]">Uptime</p>
              <p className="font-mono text-sm">{system.uptime}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">CPU</p>
              <p className="font-mono text-sm">{system.cpu_cores} inti</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Memori</p>
              <p className="font-mono text-sm">{system.memory_used_gb}GB / {system.memory_total_gb}GB</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Platform</p>
              <p className="font-mono text-sm text-xs">{system.platform}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm mb-4"
        >
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Wifi className="w-4 h-4" />
            Endpoints
          </h3>
          <div className="space-y-2">
            {Object.entries(endpoints).map(([name, data]) => (
              <div key={name} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl${getStatusBg(data.status)}`}>
                <span className="text-sm font-medium">{name}</span>
                <div className="flex items-center gap-3 text-sm">
                  {data.latency_ms && <span className="text-[var(--muted)]">{data.latency_ms}ms</span>}
                  {data.http_code && <span className="font-mono text-[var(--muted)]">{data.http_code}</span>}
                  <span className={`inline-flex items-center gap-1${getStatusColor(data.status)}`}>
                    {getStatusIcon(data.status)}
                    {getStatusLabel(data.status)}
                  </span>
                </div>
                {data.note && <p className="text-xs text-[var(--muted)] col-span-full">{data.note}</p>}
                {data.error && <p className="text-xs text-red-500 col-span-full">{data.error}</p>}
              </div>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm"
          >
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Database className="w-4 h-4" />
              SQLite
            </h3>
            <div className="space-y-2">
              {Object.entries(sqlite).map(([name, data]) => (
                <div key={name} className="flex items-center justify-between text-sm">
                  <span>{name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[var(--muted)]">{data.size}</span>
                    <span className={`inline-flex items-center gap-1${getStatusColor(data.status)}`}>
                      {getStatusIcon(data.status)}
                      {getStatusLabel(data.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm"
          >
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <HardDrive className="w-4 h-4" />
              Berkas Konfigurasi
            </h3>
            <div className="space-y-2">
              {Object.entries(json_files).map(([name, data]) => (
                <div key={name} className="flex items-center justify-between text-sm">
                  <span>{name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[var(--muted)]">{data.size}</span>
                    <span className={`inline-flex items-center gap-1${getStatusColor(data.status)}`}>
                      {getStatusIcon(data.status)}
                      {getStatusLabel(data.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm text-center"
        >
          <p className="text-xs text-[var(--muted)]">
            {meta.bot_name} · {meta.server_name} · Uptime server: {Math.floor(statusData.server_uptime / 3600)}h {(Math.floor(statusData.server_uptime / 60) % 60)}m
          </p>
          <p className="text-xs text-[var(--muted)] mt-1">
            Pembaruan otomatis setiap 60 detik · {new Date(statusData.checked_at).toLocaleString('id-ID')}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
