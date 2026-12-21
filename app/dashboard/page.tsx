// app/dashboard/page.tsx
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, apiFetch, isUnauthorized } from '@/lib/auth';

const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [1000, 2000];

export default function DashboardRedirect() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const cancelledRef = useRef(false);

  const resolveDashboard = useCallback(async () => {
    setFailed(false);

    if (!getToken()) {
      router.push('/login');
      return;
    }

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        const res = await apiFetch('/api/dashboard/me');

        if (res.success && res.data?.profile?.name) {
          router.replace(`/${res.data.profile.name}`);
          return;
        }

        // success:false tanpa 401 bukan bukti sesi habis — bisa gangguan
        // sesaat di backend. Perlakukan sebagai error transien dan retry,
        // kecuali pesannya jelas soal otorisasi.
        const message = String(res.error || res.message || '').toLowerCase();
        if (message.includes('unauthorized') || message.includes('token')) {
          router.push('/login');
          return;
        }
        throw new Error(res.error || 'Respons dashboard tidak valid');
      } catch (error) {
        if (cancelledRef.current) return;

        // Hanya 401 yang berarti harus login ulang.
        if (isUnauthorized(error)) {
          router.push('/login');
          return;
        }

        if (attempt < MAX_ATTEMPTS - 1) {
          await new Promise((resolve) =>
            setTimeout(resolve, RETRY_DELAYS_MS[attempt])
          );
          if (cancelledRef.current) return;
          continue;
        }

        // Error transien setelah retry: tetap di halaman ini, token utuh.
        setFailed(true);
      }
    }
  }, [router]);

  useEffect(() => {
    cancelledRef.current = false;
    resolveDashboard();
    return () => {
      cancelledRef.current = true;
    };
  }, [resolveDashboard]);

  if (failed) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
          <h1 className="font-[family-name:var(--font-archivo)] text-xl font-bold tracking-tight text-[var(--text)]">
            Dashboard lagi nggak bisa dimuat
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Koneksinya lagi bermasalah, bukan sesi kamu yang habis. Coba lagi
            sebentar lagi.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={resolveDashboard}
              className="min-h-11 flex-1 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              Coba lagi
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="min-h-11 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              Ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10" role="status" aria-label="Memuat dashboard">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent-text)]" />
    </div>
  );
}
