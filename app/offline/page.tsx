'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { focusRing } from '@/components/PublicEditorial';

export default function OfflinePage() {
  const router = useRouter();

  useEffect(() => {
    const onOnline = () => router.refresh();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [router]);

  return (
    <main className="flex min-h-dvh flex-col bg-[var(--bg)] px-5 py-10 text-[var(--text)] md:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end pb-10 md:pb-20">
        <Image
          src="/icons/android-chrome-192x192.png"
          alt="Logo Asuma"
          width={64}
          height={64}
          className="h-16 w-16 rounded-[var(--radius-panel)] ring-1 ring-[var(--border)]"
        />
        <p className="type-meta mt-10 flex items-center gap-2.5 text-[var(--muted)]">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--warning)]" />
          offline / asuma
        </p>
        <h1 className="type-display mt-4 max-w-3xl text-[clamp(2.6rem,7vw,4.75rem)] [text-wrap:balance]">
          Tidak ada <span className="text-[var(--accent-text)]">koneksi</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
          Koneksi internet terputus. Halaman ini akan dimuat ulang otomatis saat koneksi kembali,
          atau coba lagi sekarang.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button size="lg" onClick={() => router.refresh()}>
            Coba lagi
          </Button>
          <Link
            href="/"
            className={`inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] px-6 py-3 font-semibold text-[var(--text)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] ${focusRing}`}
          >
            Ke beranda
          </Link>
        </div>
      </div>
      <p className="type-meta mx-auto w-full max-w-6xl border-t border-[var(--border)] pt-6 text-[var(--muted)]">
        © 2026 Asuma. All rights reserved.
      </p>
    </main>
  );
}
