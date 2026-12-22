import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

const display =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]';

export type LegalSection = { heading: string; body: ReactNode };

/** Kerangka halaman legal: nav pill, judul dua warna, kartu isi bernomor. */
export function LegalPage({
  title,
  accent,
  intro,
  sections,
  crossHref,
  crossLabel,
}: {
  title: string;
  accent: string;
  intro: string;
  sections: LegalSection[];
  crossHref: string;
  crossLabel: string;
}) {
  return (
    <main className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-3 z-50 px-3 sm:top-4 sm:px-5">
        <nav
          aria-label="Utama"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full border border-[var(--border)] bg-[var(--surface)]/75 pl-4 pr-2.5 shadow-[var(--shadow-float)] backdrop-blur-xl sm:pl-5"
        >
          <Link href="/" className={`flex items-center gap-2.5 rounded-full ${focus}`}>
            <Image
              src="/icons/android-chrome-192x192.png"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl ring-1 ring-[var(--border)]"
            />
            <span className={`${display} text-lg`}>Asuma</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href={crossHref}
              className={`hidden min-h-11 items-center rounded-full px-4 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] sm:inline-flex ${focus}`}
            >
              {crossLabel}
            </Link>
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
        <h1 className={`${display} text-4xl leading-[1.08] sm:text-5xl`}>
          {title} <span className="text-[var(--accent-solid)]">{accent}</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">{intro}</p>
        <p className="mt-3 text-sm font-medium text-[var(--muted)]">
          Berlaku sejak 23 Desember 2026.
        </p>

        <article className="mt-10 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-10">
          <ol className="space-y-9">
            {sections.map((section, i) => (
              <li key={section.heading} className="flex gap-4 sm:gap-5">
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent-soft-text)]"
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h2 className={`${display} text-lg leading-snug sm:text-xl`}>
                    {section.heading}
                  </h2>
                  <div className="mt-2 space-y-3 text-[15px] leading-7 text-[var(--muted)]">
                    {section.body}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </article>

        <p className="mt-8 text-center text-sm text-[var(--muted)]">
          Lanjut baca{' '}
          <Link
            href={crossHref}
            className={`font-semibold text-[var(--accent-text)] ${focus}`}
          >
            {crossLabel}
          </Link>
          .
        </p>

        <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-8 text-[13px] text-[var(--muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} Asuma.</p>
          <p className="font-[family-name:var(--font-jetbrains)]">dibuat oleh Ditss</p>
        </footer>
      </div>
    </main>
  );
}
