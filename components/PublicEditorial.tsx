import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PublicHeader } from '@/components/PublicHeader';
import { PublicFooter } from '@/components/PublicFooter';

export const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg)] text-[var(--text)]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-12 md:px-8 md:pt-20">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}

export function MetaLine({ children }: { children: ReactNode }) {
  return (
    <p className="type-meta flex items-center gap-2.5 text-[var(--muted)]">
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
      {children}
    </p>
  );
}

export function DisplayTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="type-display mt-5 text-[clamp(2.6rem,7vw,4.75rem)] text-[var(--text)] [text-wrap:balance]">
      {children}
    </h1>
  );
}

export function IndexRow({
  index,
  href,
  title,
  description,
  meta,
}: {
  index: string;
  href: string;
  title: string;
  description: string;
  meta?: string;
}) {
  return (
    <Link
      href={href}
      className={`group grid gap-3 border-t border-[var(--border)] py-7 transition-colors hover:bg-[var(--surface)] sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-4 md:py-9 ${focusRing}`}
    >
      <span className="type-meta text-[var(--muted)] sm:col-span-1">{index}</span>
      <span className="sm:col-span-6">
        <span className="type-display block text-3xl text-[var(--text)] md:text-4xl">{title}</span>
        <span className="mt-2 block max-w-xl leading-relaxed text-[var(--muted)]">{description}</span>
      </span>
      <span className="type-meta text-[var(--muted)] sm:col-span-4">{meta}</span>
      <span className="hidden justify-self-end text-[var(--accent-text)] transition-transform motion-safe:group-hover:translate-x-1 sm:col-span-1 sm:block">
        <ArrowRight className="h-6 w-6" aria-hidden="true" />
      </span>
    </Link>
  );
}

export function NextRow({
  href,
  label,
  title,
}: {
  href: string;
  label: string;
  title: string;
}) {
  return (
    <Link
      href={href}
      className={`group mt-20 flex min-h-11 items-center justify-between gap-6 border-t border-[var(--border)] pt-7 ${focusRing}`}
    >
      <span>
        <span className="type-meta block text-[var(--muted)]">{label}</span>
        <span className="type-display mt-1 block text-2xl text-[var(--text)] md:text-3xl">{title}</span>
      </span>
      <ArrowRight
        className="h-6 w-6 shrink-0 text-[var(--accent-text)] transition-transform motion-safe:group-hover:translate-x-1"
        aria-hidden="true"
      />
    </Link>
  );
}
