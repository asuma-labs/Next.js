'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { KeyRound, MessageCircle, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

/*
  Kulit halaman masuk/daftar Asuma, mengikuti struktur referensi user:
  nav pill melayang, ilustrasi melayang di tengah, kartu radius besar.
  Ilustrasinya maskot Asuma sendiri dengan cincin orbit dan chip kaca,
  bukan aset pihak lain. Glass hanya di nav dan chip; glow satu momen
  di belakang ilustrasi.
*/

export const authDisplay =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
export const authFocus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]';
export const authInput =
  'min-h-[52px] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-base text-[var(--text)] placeholder:text-[var(--muted)] outline-none transition hover:border-[var(--border-hover)] focus:border-[var(--accent-solid)] focus:ring-4 focus:ring-[var(--accent-soft)]';
export const authLabel = 'block text-sm font-semibold text-[var(--text)]';
export const authButton =
  'flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-solid)] px-6 text-base font-semibold text-white shadow-[0_14px_30px_-12px_rgb(37_99_235/0.7)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-solid-hover)] active:translate-y-0 active:scale-[0.98] disabled:translate-y-0 disabled:opacity-50 motion-reduce:hover:translate-y-0';

const chips = [
  { icon: ShieldCheck, className: 'left-[6%] top-[16%]', delay: '0s' },
  { icon: MessageCircle, className: 'right-[5%] top-[30%]', delay: '-2s' },
  { icon: KeyRound, className: 'bottom-[18%] left-[12%]', delay: '-4s' },
];

function MascotOrbit({ small = false }: { small?: boolean }) {
  return (
    <div
      aria-hidden
      className={`relative mx-auto w-full ${small ? 'max-w-[240px]' : 'max-w-[320px]'}`}
    >
      {/* Glow biru satu momen di belakang ilustrasi */}
      <div className="absolute inset-0 -z-10 scale-110 rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.28),transparent)] blur-2xl" />
      {/* Cincin orbit elips */}
      <svg viewBox="0 0 320 220" className="w-full" fill="none">
        <ellipse
          cx="160"
          cy="112"
          rx="148"
          ry="52"
          stroke="var(--border-hover)"
          strokeWidth="1.5"
          transform="rotate(-8 160 112)"
        />
        <ellipse
          cx="160"
          cy="112"
          rx="118"
          ry="40"
          stroke="var(--accent-solid)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="3 7"
          transform="rotate(6 160 112)"
        />
      </svg>
      <Image
        src="/icons/icon.webp"
        alt=""
        width={320}
        height={320}
        priority
        className={`auth-float pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[58%] select-none drop-shadow-[0_28px_30px_rgb(37_99_235/0.4)] ${
          small ? 'w-28' : 'w-36 sm:w-40'
        }`}
      />
      {chips.map(({ icon: Icon, className, delay }) => (
        <span
          key={className}
          style={{ animationDelay: delay }}
          className={`auth-float absolute flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 text-[var(--accent-text)] shadow-[var(--shadow-float)] backdrop-blur-md ${className}`}
        >
          <Icon size={19} aria-hidden />
        </span>
      ))}
      {/* Bayangan lantai lembut di bawah maskot */}
      <div className="mx-auto -mt-3 h-4 w-36 rounded-[50%] bg-black/25 blur-md dark:bg-black/50" />
      <style>{`
        @keyframes auth-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -9px; } }
        .auth-float { animation: auth-float 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .auth-float { animation: none; } }
      `}</style>
    </div>
  );
}

export function AuthShell({
  title,
  accent,
  subcopy,
  smallIllustration = false,
  children,
  footer,
}: {
  title: string;
  accent: string;
  subcopy: string;
  smallIllustration?: boolean;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="relative min-h-dvh overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-3 z-50 px-3 sm:top-4 sm:px-5">
        <nav
          aria-label="Utama"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full border border-[var(--border)] bg-[var(--surface)]/75 pl-4 pr-2.5 shadow-[var(--shadow-float)] backdrop-blur-xl sm:pl-5"
        >
          <Link href="/" className={`flex items-center gap-2.5 rounded-full ${authFocus}`}>
            <Image
              src="/icons/android-chrome-192x192.png"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl ring-1 ring-[var(--border)]"
            />
            <span className={`${authDisplay} text-lg`}>Asuma</span>
          </Link>
          <ThemeToggle />
        </nav>
      </header>

      <div className="mx-auto w-full max-w-[440px] px-4 pb-16 pt-8 sm:pt-10">
        <MascotOrbit small={smallIllustration} />

        <section className="relative mt-2 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lift)] sm:p-8">
          <div className="flex flex-col items-center text-center">
            <Image
              src="/icons/android-chrome-192x192.png"
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 rounded-2xl shadow-[var(--shadow-card)] ring-1 ring-[var(--border)]"
            />
            <h1 className={`${authDisplay} mt-5 text-[28px] leading-tight sm:text-[32px]`}>
              {title} <span className="text-[var(--accent-solid)]">{accent}</span>
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-[var(--muted)]">{subcopy}</p>
          </div>

          <div className="mt-7">{children}</div>

          <p className="mt-6 text-center text-[13px] leading-6 text-[var(--muted)]">
            Dengan melanjutkan, kamu menyetujui{' '}
            <Link
              href="/syarat"
              className={`font-medium text-[var(--text)] underline decoration-[var(--border-hover)] underline-offset-4 hover:decoration-[var(--accent-solid)] ${authFocus}`}
            >
              Syarat &amp; Ketentuan
            </Link>{' '}
            serta{' '}
            <Link
              href="/privasi"
              className={`font-medium text-[var(--text)] underline decoration-[var(--border-hover)] underline-offset-4 hover:decoration-[var(--accent-solid)] ${authFocus}`}
            >
              Kebijakan Privasi
            </Link>
            .
          </p>
        </section>

        <div className="mt-6 text-center text-sm text-[var(--muted)]">{footer}</div>
      </div>
    </main>
  );
}
