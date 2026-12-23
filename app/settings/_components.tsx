'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

// Bahasa panel yang sama dengan Dashboard: permukaan datar radius besar,
// bayangan kartu halus, satu biru royal untuk aksi dan status aktif.
export const heading =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
export const mono = 'font-[family-name:var(--font-jetbrains)]';
export const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';
export const panelClass =
  'rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]';
export const inputClass =
  'min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors hover:border-[var(--border-hover)] focus:border-[#2563EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60';
export const primaryButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60';
export const secondaryButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-60';

export function PageHeader({
  label,
  title,
  desc,
}: {
  label: string;
  title: string;
  desc: string;
}) {
  return (
    <header className="mb-5 pt-1 sm:mb-6">
      <p className="text-sm font-semibold text-[var(--accent-text)]">{label}</p>
      <h1
        className={`${heading} mt-1 text-[clamp(1.5rem,1.25rem+1.5vw,2rem)] leading-tight text-[var(--text)] [text-wrap:balance]`}
      >
        {title}
      </h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
        {desc}
      </p>
    </header>
  );
}

export function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="animate-pulse">
      <div className="mb-6 pt-1">
        <div className="h-3 w-24 rounded bg-[var(--surface-hover)]" />
        <div className="mt-3 h-9 w-56 max-w-full rounded-lg bg-[var(--surface-hover)]" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[var(--surface-hover)]" />
      </div>
      <div className={`${panelClass} p-4 sm:p-5`} aria-hidden="true">
        <div className="space-y-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4">
              <div className="h-4 w-32 rounded bg-[var(--surface-hover)]" />
              <div className="h-4 w-24 rounded bg-[var(--surface-hover)]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[50dvh] items-center justify-center px-4 py-10">
      <div className={`${panelClass} w-full max-w-sm p-6 text-center`}>
        <h1 className={`${heading} text-xl text-[var(--text)]`}>
          Belum dapat dimuat
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Koneksi sedang bermasalah dan sesi Anda tidak berakhir. Silakan coba lagi sesaat lagi.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className={`${primaryButtonClass} mt-5 w-full ${focusRing}`}
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}

export function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 py-2.5">
      <span className="shrink-0 text-sm text-[var(--muted)]">{label}</span>
      <span className="min-w-0 text-right text-sm font-medium text-[var(--text)]">
        {children}
      </span>
    </div>
  );
}

export function CopyValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span className={`${mono} truncate text-[var(--accent-text)]`}>{value}</span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Tersalin' : `Salin ${value}`}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Tersalin' : ''}
      </span>
      {copied && (
        <span className="text-xs font-medium text-green-600 dark:text-green-400">
          Tersalin
        </span>
      )}
    </span>
  );
}
