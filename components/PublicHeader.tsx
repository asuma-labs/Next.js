'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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

const drawerLinks = links.filter((link) => link.name !== 'Register');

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
  const [mounted, setMounted] = useState(false);
  const initialActive = Math.max(
    0,
    drawerLinks.findIndex((link) => link.match(pathname)),
  );
  const [activeIndex, setActiveIndex] = useState(initialActive);
  const [indicator, setIndicator] = useState({ y: 0, height: 36, ready: false });
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const index = drawerLinks.findIndex((link) => link.match(pathname));
    if (index >= 0) setActiveIndex(index);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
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

  const minimalCross =
    crossHref && crossLabel
      ? { href: crossHref, label: crossLabel }
      : pathname === '/login'
        ? { href: '/register', label: 'Register' }
        : pathname === '/register'
          ? { href: '/login', label: 'Login' }
          : null;

  const drawer = (
    <>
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
        className={`fixed bottom-2 right-2 top-2 z-[61] flex w-[52vw] min-w-[200px] max-w-[260px] flex-col overflow-hidden rounded-[24px] border border-white/60 bg-white/65 shadow-[var(--shadow-float)] backdrop-blur-[24px] backdrop-saturate-150 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:border-white/10 dark:bg-[var(--surface)]/65 md:hidden ${
          open ? 'translate-x-0' : 'translate-x-[calc(100%+8px)]'
        }`}
      >
        <div className="flex items-center gap-2 px-3 pb-1 pt-3">
          <Image
            src="/icons/android-chrome-192x192.png"
            alt="Logo Asuma"
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 rounded-lg ring-1 ring-[var(--border)]"
          />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="whitespace-nowrap text-sm font-bold tracking-tight text-[var(--text)]">
              Asuma
            </p>
            <p className="whitespace-nowrap text-[11px] text-[var(--muted)]">Bot WhatsApp</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Tutup menu"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/70 text-[var(--text)] shadow-[var(--shadow-card)] transition active:scale-95 dark:bg-white/10 ${focus}`}
          >
            <X size={14} aria-hidden />
          </button>
        </div>

        <nav
          aria-label="Menu utama"
          className="relative min-h-0 flex-1 space-y-1 overflow-y-auto px-2.5 py-2.5"
        >
          <span
            aria-hidden
            className={`pointer-events-none absolute left-2.5 right-2.5 top-0 rounded-full bg-[var(--accent-strong)] shadow-[0_8px_20px_-8px_rgb(37_99_235/0.65)] transition-transform duration-[400ms] ease-[cubic-bezier(0.34,1.3,0.4,1)] motion-reduce:transition-none ${indicator.ready ? 'opacity-100' : 'opacity-0'}`}
            style={{ height: indicator.height, transform: `translateY(${indicator.y}px)` }}
          />
          {drawerLinks.map((link, index) => {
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
                className={`relative z-10 flex h-9 items-center gap-2.5 rounded-full px-1 pr-3 text-xs font-semibold transition-colors duration-300 active:scale-[0.98] ${focus} ${
                  isActive ? 'text-white' : 'text-[var(--text)] hover:bg-white/50 dark:hover:bg-white/10'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    isActive
                      ? 'bg-white/20 text-white ring-1 ring-white/30'
                      : 'bg-white text-[var(--accent-text)] shadow-[var(--shadow-card)] dark:bg-white/10'
                  }`}
                >
                  <Icon size={14} aria-hidden />
                </span>
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1.5 px-2.5 pb-2.5 pt-1">
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className={`flex h-8 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-strong)] px-4 text-xs font-semibold text-white shadow-[0_10px_24px_-10px_rgb(37_99_235/0.7)] transition hover:bg-[var(--accent-solid-hover)] active:scale-[0.97] ${focus}`}
          >
            Login
            <ArrowRight size={13} aria-hidden />
          </Link>
          <Link
            href="/register"
            onClick={() => setOpen(false)}
            className={`flex h-8 items-center justify-center rounded-full border border-white/70 bg-white px-4 text-xs font-semibold text-[var(--text)] transition hover:bg-white/80 active:scale-[0.97] dark:border-white/10 dark:bg-white/10 dark:hover:bg-white/15 ${focus}`}
          >
            Register
          </Link>
        </div>
      </div>
    </>
  );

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
      {variant === 'full' && mounted ? createPortal(drawer, document.body) : null}
    </header>
  );
}
