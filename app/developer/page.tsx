'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy, RefreshCw } from 'lucide-react';
import { Badge, IconButton } from '@/components/ui';
import { focusRing } from '@/components/PublicEditorial';

const BASE_URL = 'https://api.asuma.my.id';

type ApiState =
  | { kind: 'loading' }
  | { kind: 'operational'; checkedAt: Date }
  | { kind: 'responded'; systemStatus: string; checkedAt: Date }
  | { kind: 'unreachable'; checkedAt: Date };

function CopyValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setFailed(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFailed(true);
    }
  };

  return (
    <span className="inline-flex max-w-full items-center gap-2">
      <code className="type-meta break-all text-[var(--text)]">{value}</code>
      <IconButton
        label={copied ? 'Base URL tersalin' : 'Salin base URL'}
        onClick={copy}
        className="h-11 w-11"
      >
        {copied ? (
          <Check className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
      </IconButton>
      <span role="status" className="sr-only">
        {copied ? 'Base URL tersalin' : failed ? 'Penyalinan gagal, salin teks secara manual' : ''}
      </span>
    </span>
  );
}

export default function DeveloperPage() {
  const [state, setState] = useState<ApiState>({ kind: 'loading' });

  const loadStatus = useCallback(() => {
    return fetch(`${BASE_URL}/api/status`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        const systemStatus =
          typeof data?.system?.status === 'string' ? data.system.status : 'tidak diketahui';
        setState(
          systemStatus === 'operational'
            ? { kind: 'operational', checkedAt: new Date() }
            : { kind: 'responded', systemStatus, checkedAt: new Date() },
        );
      })
      .catch(() => {
        setState({ kind: 'unreachable', checkedAt: new Date() });
      });
  }, []);

  const checkStatus = useCallback(() => {
    setState({ kind: 'loading' });
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const statusText =
    state.kind === 'loading'
      ? 'Memeriksa status API'
      : state.kind === 'operational'
        ? 'API beroperasi'
        : state.kind === 'responded'
          ? `API merespons, status sistem ${state.systemStatus}`
          : 'API tidak menjawab';

  return (
    <div className="pb-16">
      <p className="type-meta flex items-center gap-2.5 text-[var(--muted)]">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
        developer / api
      </p>
      <h1 className="type-display mt-4 text-[clamp(2.2rem,5vw,3.4rem)] text-[var(--text)]">
        API <span className="text-[var(--accent-text)]">Asuma</span>
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
        API publik Asuma saat ini terbatas pada status sistem. Endpoint akun tidak didokumentasikan
        untuk publik.
      </p>

      <section
        aria-labelledby="base-url"
        className="mt-12 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <h2 id="base-url" className="type-meta text-[var(--muted)]">
              base url
            </h2>
            <div className="mt-2">
              <CopyValue value={BASE_URL} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              role="status"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-medium ${
                state.kind === 'operational'
                  ? 'text-[var(--success)]'
                  : state.kind === 'unreachable'
                    ? 'text-[var(--danger)]'
                    : 'text-[var(--muted)]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  state.kind === 'operational'
                    ? 'bg-[var(--success)]'
                    : state.kind === 'unreachable'
                      ? 'bg-[var(--danger)]'
                      : 'bg-[var(--muted)]'
                }`}
              />
              {statusText}
            </span>
            <IconButton
              label="Cek ulang status API"
              onClick={checkStatus}
              disabled={state.kind === 'loading'}
              className="border border-[var(--border)] bg-[var(--bg)]"
            >
              <RefreshCw
                className={`h-4 w-4 ${state.kind === 'loading' ? 'motion-safe:animate-spin' : ''}`}
                aria-hidden="true"
              />
            </IconButton>
          </div>
        </div>
        {state.kind !== 'loading' ? (
          <p className="type-meta mt-5 text-[var(--muted)]">
            diperiksa {state.checkedAt.toLocaleString('id-ID')}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="endpoint" className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="endpoint" className="type-display text-2xl text-[var(--text)] md:text-3xl">
            Endpoint publik
          </h2>
          <p className="type-meta text-[var(--muted)]">1 endpoint</p>
        </div>
        <div className="mt-8 grid gap-3 border-t border-[var(--border)] py-7 sm:grid-cols-12 sm:items-baseline sm:gap-6">
          <p className="sm:col-span-2">
            <Badge tone="accent">GET</Badge>
          </p>
          <p className="type-meta break-all text-base text-[var(--text)] sm:col-span-4">
            /api/status
          </p>
          <p className="leading-relaxed text-[var(--muted)] sm:col-span-4">
            Status sistem dan uptime server. Terbuka untuk publik.
          </p>
          <p className="type-meta text-[var(--muted)] sm:col-span-2 sm:text-right">tanpa token</p>
        </div>
        <div className="border-t border-[var(--border)]" />

        <h3 className="type-meta mt-10 text-[var(--muted)]">contoh permintaan</h3>
        <pre className="type-meta mt-3 overflow-x-auto rounded-[var(--radius-panel)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-[var(--text)]">
          {`GET ${BASE_URL}/api/status`}
        </pre>
        <p className="mt-6 max-w-2xl leading-relaxed text-[var(--muted)]">
          Akses API key untuk pihak luar belum tersedia. Jika dibuka, dokumentasinya akan
          diterbitkan di halaman ini.
        </p>
      </section>

      <nav aria-label="Sumber daya developer" className="mt-16">
        <a
          href="https://github.com/asuma-labs"
          target="_blank"
          rel="noreferrer"
          className={`group grid min-h-11 gap-1 border-t border-[var(--border)] py-6 transition-colors hover:bg-[var(--surface)] sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-3 ${focusRing}`}
        >
          <span className="type-display text-xl text-[var(--text)] sm:col-span-4">
            GitHub asuma-labs
          </span>
          <span className="leading-relaxed text-[var(--muted)] sm:col-span-7">
            Repositori publik Asuma di GitHub.
          </span>
          <ArrowUpRight
            className="hidden h-5 w-5 justify-self-end text-[var(--accent-text)] sm:col-span-1 sm:block"
            aria-hidden="true"
          />
        </a>
        <Link
          href="/status"
          className={`group grid min-h-11 gap-1 border-t border-[var(--border)] py-6 transition-colors hover:bg-[var(--surface)] sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-3 ${focusRing}`}
        >
          <span className="type-display text-xl text-[var(--text)] sm:col-span-4">Status</span>
          <span className="leading-relaxed text-[var(--muted)] sm:col-span-7">
            Kondisi layanan dan uptime server, diperbarui setiap 60 detik.
          </span>
          <ArrowUpRight
            className="hidden h-5 w-5 justify-self-end text-[var(--accent-text)] sm:col-span-1 sm:block"
            aria-hidden="true"
          />
        </Link>
        <div className="border-t border-[var(--border)]" />
      </nav>
    </div>
  );
}
