'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  Button,
  IconButton,
  Panel,
  Skeleton as SkeletonBar,
  buttonClassName,
  inputClassName,
  panelClassName,
} from '@/components/ui';

export const heading =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
export const mono = 'font-[family-name:var(--font-jetbrains)]';
export const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';
export const panelClass = panelClassName();
export const inputClass = inputClassName;
export const primaryButtonClass = buttonClassName('primary', 'pill');
export const secondaryButtonClass = buttonClassName('secondary', 'pill');

export function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat">
      <div className="mb-6 pt-1" aria-hidden="true">
        <SkeletonBar className="h-3 w-24" />
        <SkeletonBar className="mt-3 h-9 w-56 max-w-full rounded-lg" />
        <SkeletonBar className="mt-3 h-4 w-80 max-w-full" />
      </div>
      <Panel className="p-4 sm:p-5" aria-hidden="true">
        <div className="space-y-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4">
              <SkeletonBar className="h-4 w-32" />
              <SkeletonBar className="h-4 w-24" />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[50dvh] items-center justify-center px-4 py-10">
      <Panel className="w-full max-w-sm p-6 text-center">
        <h1 className={`${heading} text-xl text-[var(--text)]`}>
          Belum dapat dimuat
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Koneksi sedang bermasalah dan sesi Anda tidak berakhir. Silakan coba lagi sesaat lagi.
        </p>
        <Button onClick={onRetry} size="pill" className="mt-5 w-full">
          Coba lagi
        </Button>
      </Panel>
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
      <IconButton
        onClick={copy}
        label={copied ? 'Tersalin' : `Salin ${value}`}
        className="rounded-full"
      >
        {copied ? (
          <Check className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
      </IconButton>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Tersalin' : ''}
      </span>
      {copied && (
        <span className="text-xs font-medium text-[var(--success)]">
          Tersalin
        </span>
      )}
    </span>
  );
}
