'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import {
  DisplayTitle,
  MetaLine,
  PublicShell,
} from '@/components/PublicEditorial';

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
  endpoints: Record<
    string,
    {
      status: string;
      http_code?: number;
      latency_ms?: number;
      error?: string;
      note?: string;
    }
  >;
  sqlite: Record<string, { status: string; size: string; error?: string }>;
  json_files: Record<string, { status: string; size: string }>;
  meta: {
    overall: string;
    bot_name: string;
    server_name: string;
    stats: { total: number; operational: number; degraded: number; down: number };
  };
  checked_at: string;
  server_uptime: number;
}

function statusLabel(status: string) {
  switch (status) {
    case 'operational':
      return 'Beroperasi';
    case 'degraded':
      return 'Terganggu';
    case 'down':
      return 'Tidak aktif';
    case 'not_found':
      return 'Tidak ditemukan';
    default:
      return status;
  }
}

function statusTone(status: string) {
  switch (status) {
    case 'operational':
      return 'text-[var(--success)]';
    case 'degraded':
    case 'not_found':
      return 'text-[var(--warning)]';
    case 'down':
      return 'text-[var(--danger)]';
    default:
      return 'text-[var(--muted)]';
  }
}

function statusDot(status: string) {
  switch (status) {
    case 'operational':
      return 'bg-[var(--success)]';
    case 'degraded':
    case 'not_found':
      return 'bg-[var(--warning)]';
    case 'down':
      return 'bg-[var(--danger)]';
    default:
      return 'bg-[var(--muted)]';
  }
}

function StatusMark({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-medium ${statusTone(status)}`}>
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${statusDot(status)}`} />
      {statusLabel(status)}
    </span>
  );
}

function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="type-display text-2xl text-[var(--text)] md:text-3xl">
      {children}
    </h2>
  );
}

export default function StatusPage() {
  const [statusData, setStatusData] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadStatus = useCallback(() => {
    return fetch('https://api.asuma.my.id/api/status', {
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Server merespons dengan status ${res.status}`);
        const data = (await res.json()) as StatusData;
        setStatusData(data);
        setLastUpdated(new Date());
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Kesalahan tidak diketahui');
        setLastUpdated(new Date());
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const fetchStatus = useCallback(() => {
    setIsRefreshing(true);
    loadStatus().finally(() => setIsRefreshing(false));
  }, [loadStatus]);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 60000);
    return () => clearInterval(interval);
  }, [loadStatus]);

  const refreshButton = (
    <Button variant="secondary" onClick={fetchStatus} disabled={isRefreshing}>
      <RefreshCw
        className={`h-4 w-4 ${isRefreshing ? 'motion-safe:animate-spin' : ''}`}
        aria-hidden="true"
      />
      {isRefreshing ? 'Memeriksa' : 'Perbarui'}
    </Button>
  );

  if (loading) {
    return (
      <PublicShell>
        <MetaLine>status / layanan</MetaLine>
        <DisplayTitle>Status layanan</DisplayTitle>
        <p role="status" className="mt-6 text-[var(--muted)]">
          Memeriksa kondisi layanan Asuma.
        </p>
        <div className="mt-12 space-y-3" aria-hidden="true">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-5/6" />
          <Skeleton className="h-16 w-4/6" />
        </div>
      </PublicShell>
    );
  }

  if (!statusData) {
    return (
      <PublicShell>
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <MetaLine>status / layanan</MetaLine>
            <DisplayTitle>
              Server API <span className="text-[var(--danger)]">tidak terjangkau</span>
            </DisplayTitle>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">
              Halaman ini tidak dapat terhubung ke{' '}
              <span className="type-meta text-[var(--text)]">api.asuma.my.id</span>. Server mungkin
              sedang tidak aktif, dalam proses restart, atau tidak dapat dijangkau dari jaringan
              Anda.
            </p>
          </div>
          <div className="md:col-span-4 md:pt-24">
            <p className="type-meta text-[var(--muted)]">kondisi</p>
            <p className="mt-2">
              <StatusMark status="down" />
            </p>
            {error ? (
              <p className="type-meta mt-6 break-all rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[var(--danger)]">
                {error}
              </p>
            ) : null}
            <div className="mt-6">{refreshButton}</div>
            <p className="mt-6 text-sm leading-relaxed text-[var(--muted)]">
              {lastUpdated
                ? `Percobaan terakhir ${lastUpdated.toLocaleString('id-ID')}. `
                : ''}
              Pemeriksaan otomatis berjalan setiap 60 detik.
            </p>
          </div>
        </div>
      </PublicShell>
    );
  }

  const { system, endpoints, sqlite, json_files, meta } = statusData;
  const overallLabel =
    meta.overall === 'operational'
      ? 'Semua layanan beroperasi'
      : meta.overall === 'degraded'
        ? 'Sebagian layanan terganggu'
        : 'Layanan terganggu';
  const memoryPercent = Math.min(100, Math.max(0, system.memory_percent || 0));

  return (
    <PublicShell>
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <MetaLine>status / layanan</MetaLine>
          <DisplayTitle>Status layanan</DisplayTitle>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">
            Kondisi layanan Asuma dari pemeriksaan server, diperbarui setiap 60 detik.
          </p>
        </div>
        <div className="md:col-span-4 md:pt-24">
          <p className="type-meta text-[var(--muted)]">kondisi keseluruhan</p>
          <p className="type-display mt-2 text-2xl leading-tight text-[var(--text)]">
            {overallLabel}
          </p>
          <p className="mt-3">
            <StatusMark status={meta.overall} />
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border)] py-5">
        <p className="type-meta text-[var(--muted)]" role="status">
          {lastUpdated ? `diperbarui ${lastUpdated.toLocaleString('id-ID')}` : ''}
          {' · '}
          {meta.stats.operational} beroperasi · {meta.stats.degraded} terganggu ·{' '}
          {meta.stats.down} tidak aktif
        </p>
        {refreshButton}
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--warning)]"
        >
          Pembaruan terakhir gagal, data di bawah adalah hasil pemeriksaan sebelumnya. {error}
        </p>
      ) : null}

      <section aria-labelledby="sumber-daya" className="mt-16 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <SectionTitle id="sumber-daya">Sumber daya sistem</SectionTitle>
          <p className="type-meta mt-3 break-all text-[var(--muted)]">{system.platform}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:col-span-8 lg:grid-cols-4">
          <div>
            <dt className="type-meta text-[var(--muted)]">uptime</dt>
            <dd className="type-meta mt-1.5 text-base text-[var(--text)]">{system.uptime}</dd>
          </div>
          <div>
            <dt className="type-meta text-[var(--muted)]">cpu</dt>
            <dd className="type-meta mt-1.5 text-base text-[var(--text)]">
              {system.cpu_cores} inti
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="type-meta text-[var(--muted)]">memori</dt>
            <dd className="type-meta mt-1.5 text-base text-[var(--text)]">
              {system.memory_used_gb} GB / {system.memory_total_gb} GB
            </dd>
            <div
              role="progressbar"
              aria-label="Pemakaian memori"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(memoryPercent)}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface-hover)]"
            >
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${memoryPercent}%` }}
              />
            </div>
          </div>
        </dl>
      </section>

      <section aria-labelledby="endpoint" className="mt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <SectionTitle id="endpoint">Endpoint yang diperiksa</SectionTitle>
          <p className="type-meta text-[var(--muted)]">{meta.stats.total} pemeriksaan</p>
        </div>
        <div className="mt-8">
          {Object.entries(endpoints).map(([name, data]) => (
            <div
              key={name}
              className="grid gap-2 border-t border-[var(--border)] py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
            >
              <p className="font-medium text-[var(--text)] sm:col-span-5">{name}</p>
              <p className="type-meta text-[var(--muted)] sm:col-span-3">
                {data.latency_ms != null ? `${data.latency_ms} ms` : ''}
                {data.latency_ms != null && data.http_code != null ? ' · ' : ''}
                {data.http_code != null ? `HTTP ${data.http_code}` : ''}
              </p>
              <p className="sm:col-span-4 sm:text-right">
                <StatusMark status={data.status} />
              </p>
              {data.note ? (
                <p className="text-sm leading-relaxed text-[var(--muted)] sm:col-span-12">
                  {data.note}
                </p>
              ) : null}
              {data.error ? (
                <p className="type-meta break-all text-[var(--danger)] sm:col-span-12">
                  {data.error}
                </p>
              ) : null}
            </div>
          ))}
          <div className="border-t border-[var(--border)]" />
        </div>
      </section>

      <div className="mt-20 grid gap-14 md:grid-cols-2 md:gap-10">
        <section aria-labelledby="sqlite">
          <SectionTitle id="sqlite">Basis data SQLite</SectionTitle>
          <div className="mt-8">
            {Object.entries(sqlite).map(([name, data]) => (
              <div
                key={name}
                className="grid gap-1 border-t border-[var(--border)] py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
              >
                <p className="type-meta break-all text-[var(--text)] sm:col-span-5">{name}</p>
                <p className="type-meta text-[var(--muted)] sm:col-span-3">{data.size}</p>
                <p className="sm:col-span-4 sm:text-right">
                  <StatusMark status={data.status} />
                </p>
                {data.error ? (
                  <p className="type-meta break-all text-[var(--danger)] sm:col-span-12">
                    {data.error}
                  </p>
                ) : null}
              </div>
            ))}
            <div className="border-t border-[var(--border)]" />
          </div>
        </section>

        <section aria-labelledby="berkas">
          <SectionTitle id="berkas">Berkas konfigurasi</SectionTitle>
          <div className="mt-8">
            {Object.entries(json_files).map(([name, data]) => (
              <div
                key={name}
                className="grid gap-1 border-t border-[var(--border)] py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
              >
                <p className="type-meta break-all text-[var(--text)] sm:col-span-5">{name}</p>
                <p className="type-meta text-[var(--muted)] sm:col-span-3">{data.size}</p>
                <p className="sm:col-span-4 sm:text-right">
                  <StatusMark status={data.status} />
                </p>
              </div>
            ))}
            <div className="border-t border-[var(--border)]" />
          </div>
        </section>
      </div>

      <p className="type-meta mt-20 border-t border-[var(--border)] pt-6 leading-relaxed text-[var(--muted)]">
        {meta.bot_name} · {meta.server_name} · uptime server{' '}
        {Math.floor(statusData.server_uptime / 3600)}j{' '}
        {Math.floor(statusData.server_uptime / 60) % 60}m · pemeriksaan server{' '}
        {new Date(statusData.checked_at).toLocaleString('id-ID')}
      </p>
    </PublicShell>
  );
}
