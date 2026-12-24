"use client";

import { useRouter } from 'next/navigation';

const display =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';

export default function OfflinePage() {
  const router = useRouter();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)] px-4 py-10">
      <div className="w-full max-w-sm rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-card)]">
        <h1 className={`${display} text-2xl leading-tight text-[var(--text)] [text-wrap:balance]`}>
          Tidak ada koneksi
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
          Koneksi internet terputus. Periksa koneksi Anda, lalu coba lagi.
        </p>
        <button
          type="button"
          onClick={() => router.refresh()}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--accent-strong)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
