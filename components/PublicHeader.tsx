'use client';

/*
  Header publik bersama Asuma: pill kaca melayang dan drawer mobile
  glass blur dengan pill biru meluncur, diekstrak dari landing agar
  semua halaman publik memakai komponen yang sama.
  Varian full: menu lengkap untuk landing dan halaman publik.
  Varian minimal: logo, satu tautan silang, dan toggle tema untuk
  halaman masuk/daftar dan legal.
  Permukaan kaca hanya dua, nav dan drawer, supaya hierarki tetap jelas.
*/

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight,
  ChartCandlestick,
  Home as HomeIcon,
  Info,
  LayoutGrid,
  Menu,
  UserPlus,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]';

const links = [
  { name: 'Beranda', href: '/', icon: HomeIcon, match: (p: string) => p === '/' },
  { name: 'Fitur', href: '/#fitur', icon: LayoutGrid, match: () => false },
  {
    name: 'Tentang',
    href: '/about',
    icon: Info,
    match: (p: string) => p === '/about' || p.startsWith('/about/'),
  },
  {
    name: 'Trading',
    href: '/trading',
    icon: ChartCandlestick,
    match: (p: string) => p === '/trading' || p.startsWith('/trading/'),
  },
  {
    name: 'Register',
    href: '/register',
    icon: UserPlus,
    match: (p: string) => p === '/register',
  },
];

export function PublicLogo() {
  return (
    <Link href="/" className={`flex items-center gap-2.5 rounded-full ${focus}`}>
      <Image
        src="/icons/android-chrome-192x192.png"
        alt="Logo Asuma"
        width={32}
        height={32}
        className="h-9 w-9 rounded-xl ring-1 ring-[var(--border)]"
      />
      <span className="text-base font-bold tracking-tight text-[var(--text)]">Asuma</span>
    </Link>
  );
}

export function PublicHeader({
  variant = 'full',
  crossHref,
  crossLabel,
}: {
  variant?: 'full' | 'minimal';
  crossHref?: string;
  crossLabel?: string;
}) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const initialActive = Math.max(
    0,
    links.findIndex((link) => link.match(pathname)),
  );
  const [activeIndex, setActiveIndex] = useState(initialActive);
  const [indicator, setIndicator] = useState({ y: 0, height: 56, ready: false });
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  // Item aktif mengikuti halaman saat ini.
  useEffect(() => {
    const index = links.findIndex((link) => link.match(pathname));
    if (index >= 0) setActiveIndex(index);
  }, [pathname]);

  // Indikator pill biru meluncur ke item terpilih.
  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) setIndicator({ y: el.offsetTop, height: el.offsetHeight, ready: true });
  }, [activeIndex, open]);

  const pickItem = (index: number, href: string) => (e: React.MouseEvent) => {
    setActiveIndex(index);
    if (href.includes('#') && pathname === '/') {
      setOpen(false);
      return;
    }
    e.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (navTimer.current) clearTimeout(navTimer.current);
    navTimer.current = setTimeout(
      () => {
        setOpen(false);
        router.push(href);
      },
      reduced ? 0 : 280,
    );
  };

  // Drawer modal: kunci scroll halaman, Escape menutup, Tab berputar di dalam.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !drawerRef.current) return;
      const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  // Varian minimal: tautan silang dari pemanggil, atau pasangan
  // Login/Register untuk halaman masuk dan daftar.
  const minimalCross =
    crossHref && crossLabel
      ? { href: crossHref, label: crossLabel }
      : pathname === '/login'
        ? { href: '/register', label: 'Register' }
        : pathname === '/register'
          ? { href: '/login', label: 'Login' }
          : null;

  return (
    <header className="sticky top-3 z-50 px-3 sm:top-4 sm:px-5">
      <nav
        aria-label="Utama"
        className="mx-auto max-w-6xl rounded-full border border-[var(--border)] bg-[var(--surface)]/75 shadow-[var(--shadow-float)] backdrop-blur-xl"
      >
        <div className="flex h-16 items-center justify-between pl-4 pr-2.5 sm:pl-5">
          <PublicLogo />
          {variant === 'minimal' ? (
            <div className="flex items-center gap-1">
              {minimalCross && (
                <Link
                  href={minimalCross.href}
                  className={`inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] sm:px-4 ${focus}`}
                >
                  {minimalCross.label}
                </Link>
              )}
              <ThemeToggle />
            </div>
          ) : (
            <>
              <div className="hidden items-center gap-1 md:flex">
                {links.map((link) => {
                  const isCurrent = link.match(pathname);
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`rounded-full px-3.5 py-2 text-sm transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focus} ${
                        isCurrent
                          ? 'font-semibold text-[var(--text)]'
                          : 'font-medium text-[var(--muted)]'
                      }`}
                    >
                      {link.name}
                    </Link>
                  );
                })}
                <Link
                  href="/login"
                  className={`ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_26px_-10px_rgb(37_99_235/0.65)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-solid-hover)] active:translate-y-0 active:scale-[0.97] motion-reduce:hover:translate-y-0 ${focus}`}
                >
                  Login
                  <ArrowRight size={15} aria-hidden />
                </Link>
                <ThemeToggle />
              </div>
              <div className="flex items-center gap-2 md:hidden">
                <ThemeToggle />
                <button
                  ref={triggerRef}
                  type="button"
                  onClick={() => setOpen(true)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition hover:bg-[var(--surface-hover)] active:scale-95 md:hidden ${focus}`}
                  aria-label="Buka menu"
                  aria-expanded={open}
                  aria-controls="menu-drawer"
                >
                  <Menu size={19} aria-hidden />
                </button>
              </div>
            </>
          )}
        </div>
      </nav>

      {variant === 'full' && (
        <>
          {/* Drawer kanan: kaca blur, item pill berikon lingkaran,
              aktif biru solid, dua tombol di bawah. */}
          <div
            aria-hidden={!open}
            onClick={close}
            className={`fixed inset-0 z-[60] bg-black/35 backdrop-blur-[6px] backdrop-saturate-150 transition-opacity duration-300 motion-reduce:transition-none md:hidden ${
              open ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          />
          <div
            ref={drawerRef}
            id="menu-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu Asuma"
            inert={!open}
            className={`drawer-glass fixed inset-y-0 right-0 z-[61] flex w-[min(86vw,22rem)] flex-col rounded-l-[2rem] border-l border-[var(--border)] shadow-[var(--shadow-float)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden ${
              open ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="flex items-center gap-3 px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
              <Image
                src="/icons/android-chrome-192x192.png"
                alt="Logo Asuma"
                width={40}
                height={40}
                className="h-10 w-10 rounded-2xl ring-1 ring-[var(--border)]"
              />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-base font-bold tracking-tight text-[var(--text)]">Asuma</p>
                <p className="truncate text-[13px] text-[var(--muted)]">
                  Bot WhatsApp untuk grup dan chat harian
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Tutup menu"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-card)] transition active:scale-95 ${focus}`}
              >
                <X size={19} aria-hidden />
              </button>
            </div>

            <nav
              aria-label="Menu utama"
              className="relative flex-1 space-y-1.5 overflow-y-auto px-4 py-4"
            >
              <span
                aria-hidden
                className={`pointer-events-none absolute left-4 right-4 top-0 rounded-full bg-[var(--accent-solid)] shadow-[0_12px_28px_-10px_rgb(37_99_235/0.65)] transition-transform duration-[400ms] ease-[cubic-bezier(0.34,1.3,0.4,1)] motion-reduce:transition-none ${indicator.ready ? 'opacity-100' : 'opacity-0'}`}
                style={{ height: indicator.height, transform: `translateY(${indicator.y}px)` }}
              />
              {links.map((link, index) => {
                const Icon = link.icon;
                const isActive = index === activeIndex;
                return (
                  <Link
                    key={link.name}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    href={link.href}
                    onClick={pickItem(index, link.href)}
                    aria-current={link.match(pathname) ? 'page' : undefined}
                    className={`relative z-10 flex min-h-14 items-center gap-3.5 rounded-full px-3 py-2.5 text-[15px] font-semibold transition-colors duration-300 active:scale-[0.98] ${focus} ${
                      isActive ? 'text-white' : 'text-[var(--text)] hover:bg-[var(--surface)]/50'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white ring-1 ring-white/30'
                          : 'bg-[var(--surface)] text-[var(--accent-text)] shadow-[var(--shadow-card)]'
                      }`}
                    >
                      <Icon size={19} aria-hidden />
                    </span>
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            <div className="space-y-2.5 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={`flex min-h-13 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-4 py-3.5 text-[15px] font-bold text-white shadow-[0_14px_32px_-12px_rgb(37_99_235/0.7)] transition hover:bg-[var(--accent-solid-hover)] active:scale-[0.97] ${focus}`}
              >
                Login
                <ArrowRight size={16} aria-hidden />
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className={`flex min-h-13 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-[15px] font-bold text-[var(--text)] transition hover:bg-[var(--surface-hover)] active:scale-[0.97] ${focus}`}
              >
                Register
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
