'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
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

/*
 * Geometri mengikuti referensi: pill kaca dengan outline bercahaya
 * mengelilingi seluruh pill, dan di item aktif garis atasnya naik
 * membentuk gundukan yang menonjol keluar dari pill, mengelilingi
 * ikon aktif. Jadi outline bukan hiasan di dalam pill, melainkan
 * bentuk pill itu sendiri yang berubah.
 *
 * Kanvas SVG setinggi NAV_HEIGHT: zona gundukan MOUND_SPACE di atas,
 * pill PILL_HEIGHT di bawahnya. Puncak gundukan di PEAK_Y, yaitu
 * 21px di atas garis atas pill. Lebar gundukan 2 * MOUND_HALF,
 * menyempit lewat scaleX bila item aktif di tepi supaya tidak
 * keluar dari pill di layar 320px.
 */
const MOUND_SPACE = 24;
const PILL_HEIGHT = 64;
const NAV_HEIGHT = MOUND_SPACE + PILL_HEIGHT;
const TOP_Y = MOUND_SPACE;
const BOTTOM_Y = NAV_HEIGHT - 1;
const RADIUS = (PILL_HEIGHT - 1) / 2;
const PEAK_Y = 3;
const MOUND_HALF = 34;
const SLIDE_MS = 450;

const glassFill = 'color-mix(in srgb, var(--surface) 82%, transparent)';

/**
 * Navigasi pill kaca dengan gundukan outline di item aktif.
 * Glass hanya di permukaan ini, satu-satunya di area login,
 * supaya hierarki tetap jelas dan tidak jadi dekorasi di mana-mana.
 *
 * Garis atas pill dihapus di segmen gundukan lewat mask, lalu kurva
 * gundukan menyambung kedua ujungnya, jadi outline terbaca satu
 * garis utuh. Posisi gundukan dianimasikan dengan rAF (bukan
 * transisi path, yang tidak didukung semua browser) dan berhenti
 * total di prefers-reduced-motion.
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
  const [moundX, setMoundX] = useState<number | null>(null);
  const moundXRef = useRef<number | null>(null);
  const lastActiveRef = useRef(-2);
  const maskId = useId().replace(/[^a-zA-Z0-9_-]/g, '');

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

  const activeCenter =
    activeIndex >= 0 && centers[activeIndex] > 0 ? centers[activeIndex] : null;

  // Geser gundukan ke item aktif. Snap saat pertama tampil atau saat
  // lebar berubah (resize), animasi hanya saat item aktif berganti.
  useEffect(() => {
    if (activeCenter === null) {
      lastActiveRef.current = activeIndex;
      moundXRef.current = null;
      setMoundX(null);
      return;
    }
    const from = moundXRef.current;
    const indexChanged = lastActiveRef.current !== activeIndex;
    lastActiveRef.current = activeIndex;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (from === null || !indexChanged || reduced) {
      moundXRef.current = activeCenter;
      setMoundX(activeCenter);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / SLIDE_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      const x = from + (activeCenter - from) * eased;
      moundXRef.current = x;
      setMoundX(x);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeCenter, activeIndex]);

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

  const showMound = width > 0 && moundX !== null;
  // Gundukan menyempit di dekat tepi pill, ikon tetap di tengahnya.
  const moundScale = showMound
    ? Math.min(1, (moundX - 3) / MOUND_HALF, (width - moundX - 3) / MOUND_HALF)
    : 1;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 md:hidden ${className}`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        ref={navRef}
        aria-label="Navigasi utama"
        className="relative mx-auto flex max-w-md items-stretch"
        style={{ height: NAV_HEIGHT }}
      >
        {/* Blur kaca hanya di area pill; gundukan di atasnya diisi
            warna permukaan yang sama lewat SVG. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl"
          style={{ top: MOUND_SPACE }}
        />
        {width > 0 && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox={`0 0 ${width} ${NAV_HEIGHT}`}
            preserveAspectRatio="none"
          >
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse">
                <rect x={0} y={0} width={width} height={NAV_HEIGHT} fill="white" />
                {showMound && (
                  <rect
                    x={moundX - (MOUND_HALF + 1) * moundScale}
                    y={TOP_Y - 3}
                    width={(MOUND_HALF + 1) * 2 * moundScale}
                    height={6}
                    fill="black"
                  />
                )}
              </mask>
            </defs>

            {/* Isi gundukan, menyambung ke isi pill di garis atas. */}
            {showMound && (
              <g transform={`translate(${moundX} 0) scale(${moundScale} 1)`}>
                <path
                  d={`M ${-MOUND_HALF} ${TOP_Y + 1} C ${-MOUND_HALF + 4} ${TOP_Y}, ${-MOUND_HALF + 8} ${PEAK_Y}, 0 ${PEAK_Y} C ${MOUND_HALF - 8} ${PEAK_Y}, ${MOUND_HALF - 4} ${TOP_Y}, ${MOUND_HALF} ${TOP_Y + 1} L ${MOUND_HALF} ${TOP_Y + 2} L ${-MOUND_HALF} ${TOP_Y + 2} Z`}
                  fill={glassFill}
                />
              </g>
            )}

            {/* Pill: isi kaca + outline bercahaya tipis menyeluruh,
                garis atasnya terpotong mask di segmen gundukan. */}
            <rect
              x={1}
              y={TOP_Y}
              width={width - 2}
              height={PILL_HEIGHT - 1}
              rx={RADIUS}
              fill={glassFill}
              stroke="var(--accent-text)"
              strokeOpacity={0.45}
              strokeWidth={1.5}
              mask={`url(#${maskId})`}
            />

            {/* Kurva gundukan + garis bawah yang lebih terang,
                keduanya bercahaya biru Asuma. */}
            <g style={{ filter: 'drop-shadow(0 0 6px rgba(37, 99, 235, 0.55))' }}>
              {showMound && (
                <g transform={`translate(${moundX} 0) scale(${moundScale} 1)`}>
                  <path
                    d={`M ${-MOUND_HALF} ${TOP_Y + 0.5} C ${-MOUND_HALF + 4} ${TOP_Y}, ${-MOUND_HALF + 8} ${PEAK_Y}, 0 ${PEAK_Y} C ${MOUND_HALF - 8} ${PEAK_Y}, ${MOUND_HALF - 4} ${TOP_Y}, ${MOUND_HALF} ${TOP_Y + 0.5}`}
                    fill="none"
                    stroke="var(--accent-text)"
                    strokeOpacity={0.95}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                </g>
              )}
              <path
                d={`M 1 ${TOP_Y + RADIUS} A ${RADIUS} ${RADIUS} 0 0 0 ${1 + RADIUS} ${BOTTOM_Y} L ${width - 1 - RADIUS} ${BOTTOM_Y} A ${RADIUS} ${RADIUS} 0 0 0 ${width - 1} ${TOP_Y + RADIUS}`}
                fill="none"
                stroke="var(--accent-text)"
                strokeOpacity={0.9}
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
              className={`pointer-events-auto relative z-10 flex min-h-11 min-w-0 flex-1 flex-col items-center justify-start rounded-full px-1 pt-8 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB] ${
                active
                  ? 'text-[var(--text)]'
                  : 'text-[var(--muted)] hover:text-[var(--text)] active:text-[var(--text)]'
              }`}
            >
              {/* Ikon aktif terangkat masuk ke gundukan, titik
                  bercahaya tepat di bawahnya, label tetap di pill. */}
              <span
                className="relative flex flex-col items-center transition-transform duration-[450ms] ease-out motion-reduce:transition-none"
                style={{ transform: active ? 'translateY(-18px)' : 'translateY(0)' }}
              >
                <span className="relative">
                  <Icon
                    aria-hidden="true"
                    className={`h-6 w-6 ${active ? 'text-[var(--text)]' : ''}`}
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
                  aria-hidden="true"
                  className={`mt-1.5 h-1 w-1 rounded-full bg-[var(--accent-text)] shadow-[0_0_6px_rgba(37,99,235,0.9)] transition-opacity duration-300 motion-reduce:transition-none ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </span>
              <span
                className={`mt-1 max-w-full truncate text-[11px] leading-none ${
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
