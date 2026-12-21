'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export const heading =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
export const mono = 'font-[family-name:var(--font-jetbrains)]';
export const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';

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
    <header className="mb-8 border-b border-[var(--border)] pb-6">
      <p
        className={`${mono} text-[11px] font-medium uppercase tracking-widest text-[var(--muted)]`}
      >
        {label}
      </p>
      <h1 className={`${heading} mt-2 text-3xl text-[var(--text)]`}>{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
        {desc}
      </p>
    </header>
  );
}

export function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="animate-pulse">
      <div className="mb-8 border-b border-[var(--border)] pb-6">
        <div className="h-3 w-24 rounded bg-[var(--surface-hover)]" />
        <div className="mt-3 h-9 w-56 rounded bg-[var(--surface-hover)]" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[var(--surface-hover)]" />
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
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
    <div className="flex min-h-[50vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
        <h1 className={`${heading} text-xl text-[var(--text)]`}>
          Lagi nggak bisa dimuat
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Koneksinya lagi bermasalah, bukan sesi kamu yang habis. Coba lagi
          sebentar lagi.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className={`mt-5 min-h-11 w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] ${focusRing}`}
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
    <div className="flex min-h-11 items-center justify-between gap-4 py-3">
      <span className="text-sm text-[var(--muted)]">{label}</span>
      <span className="text-right text-sm font-medium text-[var(--text)]">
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
    <span className="inline-flex items-center gap-2">
      <span className={`${mono} break-all`}>{value}</span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Tersalin' : `Salin ${value}`}
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
      >
        {copied ? (
          <Check className="h-4 w-4 text-[var(--accent-text)]" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Tersalin' : ''}
      </span>
    </span>
  );
}
