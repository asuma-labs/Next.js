'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, ArrowUpRight, Github, RefreshCw } from 'lucide-react';
import {
  CopyValue,
  PageHeader,
  focusRing,
  heading,
  mono,
} from '../settings/_components';

const BASE_URL = 'https://api.asuma.my.id';

const ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/status',
    desc: 'Status sistem dan uptime server. Publik, tanpa token.',
  },
  {
    method: 'GET',
    path: '/api/profile/{username}',
    desc: 'Profil publik user: nama, bio, statistik permainan, pengikut.',
  },
  {
    method: 'GET',
    path: '/api/dashboard/me',
    desc: 'Data akun sendiri. Butuh header Authorization: Bearer <token> dari login OTP.',
  },
];

type ApiStatus = 'loading' | 'operational' | 'down';

export default function DeveloperPage() {
  const [status, setStatus] = useState<ApiStatus>('loading');

  const checkStatus = useCallback(async () => {
    setStatus('loading');
    try {
      const res = await fetch(`${BASE_URL}/api/status`, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setStatus(
        data?.system?.status === 'operational' ? 'operational' : 'down'
      );
    } catch {
      setStatus('down');
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return (
    <div>
      <PageHeader
        label="Developer"
        title="API Asuma"
        desc="Backend yang sama yang dipakai website dan bot ini. Endpoint di bawah yang memang ada dan terbukti jalan, bukan daftar karangan."
      />

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Base URL
            </h2>
            <div className="mt-2 text-sm text-[var(--text)]">
              <CopyValue value={BASE_URL} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              role="status"
              className={`inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium ${
                status === 'operational'
                  ? 'text-[var(--accent-text)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              {status === 'loading'
                ? 'Mengecek status'
                : status === 'operational'
                  ? 'API operational'
                  : 'API lagi nggak menjawab'}
            </span>
            <button
              type="button"
              onClick={checkStatus}
              aria-label="Cek ulang status API"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
            >
              <RefreshCw
                className={`h-4 w-4 ${status === 'loading' ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="endpoint" className="mt-8">
        <h2 id="endpoint" className={`${heading} text-xl text-[var(--text)]`}>
          Endpoint
        </h2>
        <div className="mt-4 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6">
          {ENDPOINTS.map((endpoint) => (
            <div key={endpoint.path} className="py-4">
              <p className={`${mono} break-all text-sm text-[var(--text)]`}>
                <span className="mr-2 font-semibold text-[var(--accent-text)]">
                  {endpoint.method}
                </span>
                {endpoint.path}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                {endpoint.desc}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
          Login pakai OTP WhatsApp di halaman{' '}
          <Link
            href="/login"
            className={`font-medium text-[var(--accent-text)] underline-offset-4 hover:underline ${focusRing} rounded`}
          >
            /login
          </Link>
          , token-nya dikirim sebagai Bearer untuk endpoint akun.
        </p>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <a
          href="https://github.com/asuma-labs"
          target="_blank"
          rel="noreferrer"
          className={`group min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
        >
          <Github className="h-6 w-6 text-[var(--muted)] group-hover:text-[var(--text)]" aria-hidden="true" />
          <span className="mt-4 flex items-center gap-1.5 font-[family-name:var(--font-archivo)] text-lg font-bold text-[var(--text)]">
            GitHub asuma-labs
            <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
          </span>
          <span className="mt-1 block text-sm text-[var(--muted)]">
            Kode dan proyek lain yang lagi dikerjain.
          </span>
        </a>
        <Link
          href="/status"
          className={`group min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
        >
          <Activity className="h-6 w-6 text-[var(--muted)] group-hover:text-[var(--text)]" aria-hidden="true" />
          <span className="mt-4 flex items-center gap-1.5 font-[family-name:var(--font-archivo)] text-lg font-bold text-[var(--text)]">
            Status sistem
            <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
          </span>
          <span className="mt-1 block text-sm text-[var(--muted)]">
            Uptime dan kondisi server, apa adanya.
          </span>
        </Link>
      </section>
    </div>
  );
}
