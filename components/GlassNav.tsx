'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  ChartCandlestick,
  Home,
  MessagesSquare,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { apiFetch, getToken } from '@/lib/auth';

export type GlassNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badgeKey?: 'dm-unread';
  /** Cocok persis saja, untuk /dashboard yang jadi awalan route lain. */
  exact?: boolean;
};

/** Item utama area login. Semua route nyata, tidak ada route palsu. */
export const glassNavItems: GlassNavItem[] = [
  { href: '/dashboard', label: 'Beranda', icon: Home, exact: true },
  { href: '/dashboard/chat', label: 'Chat', icon: MessagesSquare, badgeKey: 'dm-unread' },
  { href: '/trading', label: 'Trading', icon: ChartCandlestick },
  { href: '/dashboard/billing', label: 'Upgrade', icon: ArrowUpRight },
  { href: '/settings/profile', label: 'Profil', icon: UserRound },
];

function isActive(pathname: string, item: GlassNavItem): boolean {
  if (item.exact) return pathname === item.href;
  if (item.href === '/settings/profile') return pathname.startsWith('/settings');
  if (item.href === '/dashboard/chat') {
    return pathname.startsWith('/dashboard/chat') || pathname.startsWith('/dashboard/dm');
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

const NAV_HEIGHT = 68;
/** Garis dasar bercahaya di bawah ikon, di atas label. */
const BASE_Y = 46;
/** Puncak lengkungan mengelilingi ikon aktif. */
const PEAK_Y = 7;

/**
 * Navigasi pill kaca dengan indikator garis melengkung.
 * Glass hanya di permukaan ini, satu-satunya di area login,
 * supaya hierarki tetap jelas dan tidak jadi dekorasi di mana-mana.
 * Lengkungan adalah satu grup SVG yang digeser dengan transform,
 * jadi animasinya di compositor dan berhenti di reduced-motion.
 */
export function GlassNav({
  items = glassNavItems,
  className = '',
}: {
  items?: GlassNavItem[];
  className?: string;
}) {
  const pathname = usePathname() ?? '';
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [centers, setCenters] = useState<number[]>([]);
  const [width, setWidth] = useState(0);
  const [dmUnread, setDmUnread] = useState(0);
  const [hasToken, setHasToken] = useState(false);

  const activeIndex = items.findIndex((item) => isActive(pathname, item));

  const measure = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    const navRect = nav.getBoundingClientRect();
    setWidth(navRect.width);
    setCenters(
      itemRefs.current.map((el) => {
        if (!el) return 0;
        const rect = el.getBoundingClientRect();
        return rect.left - navRect.left + rect.width / 2;
      })
    );
  }, []);

  useEffect(() => {
    measure();
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [measure, items.length]);

  useEffect(() => {
    setHasToken(Boolean(getToken()));
  }, [pathname]);

  // Badge unread Chat: pola yang sama dengan sidebar, tanpa polling.
  const hasDmBadge = items.some((item) => item.badgeKey === 'dm-unread');
  useEffect(() => {
    if (!hasDmBadge || !getToken()) return;
    let cancelled = false;
    apiFetch('/api/dm/conversations')
      .then((res) => {
        if (!cancelled && res?.success) {
          setDmUnread(Number(res.data?.totalUnread || 0));
        }
      })
      .catch(() => {
        /* badge opsional, abaikan gagal */
      });
    const onUnread = (event: Event) => {
      const detail = (event as CustomEvent<number>).detail;
      if (typeof detail === 'number') setDmUnread(detail);
    };
    window.addEventListener('asuma:dm-unread', onUnread);
    return () => {
      cancelled = true;
      window.removeEventListener('asuma:dm-unread', onUnread);
    };
  }, [hasDmBadge]);

  if (!hasToken) return null;

  const activeCenter = activeIndex >= 0 ? centers[activeIndex] : undefined;
  const showIndicator = width > 0 && activeCenter !== undefined && activeCenter > 0;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 md:hidden ${className}`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        ref={navRef}
        aria-label="Navigasi utama"
        className="pointer-events-auto relative mx-auto flex max-w-md items-stretch rounded-full border border-[var(--border)] shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        style={{
          height: NAV_HEIGHT,
          backgroundColor: 'color-mix(in srgb, var(--surface) 78%, transparent)',
        }}
      >
        {showIndicator && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox={`0 0 ${width} ${NAV_HEIGHT}`}
            preserveAspectRatio="none"
          >
            <line
              x1={14}
              x2={width - 14}
              y1={BASE_Y}
              y2={BASE_Y}
              stroke="var(--accent-solid)"
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.55}
            />
            <g
              style={{
                transform: `translateX(${activeCenter}px)`,
                transitionProperty: 'transform',
                transitionDuration: '450ms',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                filter: 'drop-shadow(0 0 6px rgba(37, 99, 235, 0.65))',
              }}
              className="motion-reduce:transition-none"
            >
              <path
                d={`M -36 ${BASE_Y} C -25 ${BASE_Y}, -27 ${PEAK_Y}, 0 ${PEAK_Y} C 27 ${PEAK_Y}, 25 ${BASE_Y}, 36 ${BASE_Y}`}
                fill="none"
                stroke="var(--accent-text)"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </g>
          </svg>
        )}
        {items.map((item, index) => {
          const Icon = item.icon;
          const active = index === activeIndex;
          return (
            <Link
              key={item.href}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`relative z-10 flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full px-1 pt-1.5 pb-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB] ${
                active
                  ? 'text-[var(--text)]'
                  : 'text-[var(--muted)] hover:text-[var(--text)] active:text-[var(--text)]'
              }`}
            >
              <span className="relative">
                <Icon
                  aria-hidden="true"
                  className={`h-6 w-6 ${active ? 'text-[var(--accent-text)]' : ''}`}
                  strokeWidth={active ? 2.4 : 2}
                />
                {item.badgeKey === 'dm-unread' && dmUnread > 0 && (
                  <span
                    className="absolute -top-1.5 -right-3 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[11px] font-bold text-white"
                    aria-label={`${dmUnread} pesan belum dibaca`}
                  >
                    {dmUnread > 99 ? '99+' : dmUnread}
                  </span>
                )}
              </span>
              <span
                className={`max-w-full truncate text-[11px] leading-none ${
                  active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
