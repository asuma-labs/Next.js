'use client';

/*
 * Diadaptasi dari kode GlassNav yang diberikan user: geometri garis
 * bercahaya di dasar pill yang naik melengkung mengelilingi ikon
 * aktif, spring physics dengan stretch mengikuti kecepatan, drag
 * mengikuti jari, lens kaca saat ditekan, dan bar membesar saat
 * press. Item, warna, dan navigasinya disesuaikan ke Asuma.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  ChartCandlestick,
  Home,
  MessageCircle,
  User,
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
  { href: '/dashboard/chat', label: 'Chat', icon: MessageCircle, badgeKey: 'dm-unread' },
  { href: '/trading', label: 'Trading', icon: ChartCandlestick },
  { href: '/dashboard/billing', label: 'Upgrade', icon: ArrowUpRight },
  { href: '/settings/profile', label: 'Profil', icon: User },
];

function isActive(pathname: string, item: GlassNavItem): boolean {
  if (item.exact) return pathname === item.href;
  if (item.href === '/settings/profile') return pathname.startsWith('/settings');
  if (item.href === '/dashboard/chat') {
    return pathname.startsWith('/dashboard/chat') || pathname.startsWith('/dashboard/dm');
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

const PAD = 8;

const css = `
.gn{position:relative;width:100%;max-width:520px;margin:0 auto;color:var(--text);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.gn *{box-sizing:border-box;margin:0;padding:0}
.gn-bar{position:relative;height:80px;touch-action:none;cursor:pointer;transition:transform .4s cubic-bezier(.3,1.7,.5,1)}
.gn[data-press] .gn-bar{transform:scale(1.035);cursor:grabbing}
.gn-glass{position:absolute;inset:0;border-radius:40px;overflow:hidden;background:color-mix(in srgb,var(--surface) 55%,transparent);border:1px solid color-mix(in srgb,var(--text) 22%,transparent);backdrop-filter:blur(18px) saturate(1.6);-webkit-backdrop-filter:blur(18px) saturate(1.6);box-shadow:0 16px 40px rgba(0,0,0,.35),inset 0 1px 1px color-mix(in srgb,var(--text) 25%,transparent)}
.gn-glass svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.gn-line{fill:none;stroke:var(--accent-text);stroke-width:2.5;filter:drop-shadow(0 0 4px #2563eb) drop-shadow(0 0 9px #2563eb)}
.gn-lens{position:absolute;left:0;top:-8px;height:96px;border-radius:48px;pointer-events:none;opacity:0;scale:.6;transition:opacity .2s,scale .35s cubic-bezier(.3,1.7,.5,1);background:radial-gradient(120% 80% at 50% 0%,color-mix(in srgb,var(--text) 28%,transparent),color-mix(in srgb,var(--text) 4%,transparent) 55%,color-mix(in srgb,var(--text) 14%,transparent));border:1px solid color-mix(in srgb,var(--text) 45%,transparent);backdrop-filter:blur(2px) brightness(1.18) saturate(1.8);-webkit-backdrop-filter:blur(2px) brightness(1.18) saturate(1.8);box-shadow:inset 0 2px 6px color-mix(in srgb,var(--text) 45%,transparent),inset 0 -6px 14px rgba(37,99,235,.3),inset 6px 0 10px rgba(255,160,140,.12),inset -6px 0 10px rgba(140,180,255,.16),0 10px 24px rgba(0,0,0,.3)}
.gn[data-press] .gn-lens{opacity:1;scale:1}
.gn-list{position:relative;display:grid;height:100%;padding:0 ${PAD}px;list-style:none}
.gn-list li{min-width:0}
.gn-tab{position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;background:none;border:0;color:inherit;font:600 11px inherit;cursor:inherit}
.gn-tab>span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.85}
.gn-tab svg{width:24px;height:24px;flex:none;transition:transform .35s cubic-bezier(.3,1.7,.5,1)}
.gn-tab[data-on] svg{transform:translateY(-3px)}
.gn[data-press] .gn-tab[data-on] svg{transform:translateY(-4px) scale(1.3)}
.gn-tab:focus-visible{outline:2px solid var(--accent-text);outline-offset:-10px;border-radius:24px}
.gn-badge{position:absolute;top:14px;left:calc(50% + 6px);display:inline-flex;align-items:center;justify-content:center;min-width:20px;min-height:20px;padding:0 5px;border-radius:999px;background:#2563eb;color:#fff;font-size:11px;font-weight:700;line-height:1}
@media (prefers-reduced-motion:reduce){.gn *{transition:none!important}}
`;

export function GlassNav({
  items = glassNavItems,
  className = '',
}: {
  items?: GlassNavItem[];
  className?: string;
}) {
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const active = items.findIndex((item) => isActive(pathname, item));
  const [hover, setHover] = useState(active >= 0 ? active : 0);
  const [pressed, setPressed] = useState(false);
  const [dmUnread, setDmUnread] = useState(0);
  const [hasToken, setHasToken] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const line = useRef<SVGPathElement>(null);
  const area = useRef<SVGPathElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const motion = useRef({ x: 0, v: 0, goal: 0, frame: 0, ready: false, down: false });
  const current = useRef(active);

  const step = useCallback(
    () => ((bar.current?.clientWidth ?? 0) - PAD * 2) / items.length,
    [items.length]
  );
  const center = useCallback((i: number) => PAD + step() * (i + 0.5), [step]);

  const draw = useCallback(() => {
    const { x, v } = motion.current;
    const W = bar.current?.clientWidth ?? 0;
    const b = 75;
    const t = 7;
    // Halaman di luar lima item (mis. /developer) dan tidak sedang
    // ditekan: garis rata di dasar, tidak ada lengkungan palsu.
    if (current.current < 0 && !motion.current.down) {
      line.current?.setAttribute('d', `M0 ${b}L${W} ${b}`);
      area.current?.setAttribute('d', '');
      return;
    }
    const w = Math.min(W * 0.135, 64);
    const s = Math.min(Math.abs(v) * 0.9, 18);
    const l = w + (v > 0 ? s : 0);
    const r = w + (v < 0 ? s : 0);
    const curve = `C${x - l * 0.45} ${b} ${x - w * 0.62} ${t} ${x} ${t}C${x + w * 0.62} ${t} ${x + r * 0.45} ${b} ${x + r} ${b}`;
    line.current?.setAttribute('d', `M0 ${b}L${x - l} ${b}${curve}L${W} ${b}`);
    area.current?.setAttribute('d', `M${x - l} ${b}${curve}Z`);
    if (lens.current) {
      const size = step() + 16;
      const stretch = Math.min(Math.abs(v) * 0.025, 0.35);
      lens.current.style.width = `${size}px`;
      lens.current.style.transform = `translateX(${x - size / 2}px) scale(${1 + stretch},${1 - stretch * 0.45})`;
    }
  }, [step]);

  const run = useCallback(() => {
    const m = motion.current;
    if (m.frame) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      m.v = (m.v + (m.goal - m.x) * (m.down ? 0.18 : 0.11)) * (m.down ? 0.62 : 0.74);
      m.x += m.v;
      const done = still || (Math.abs(m.v) < 0.05 && Math.abs(m.goal - m.x) < 0.2);
      if (done) {
        m.x = m.goal;
        m.v = 0;
      }
      draw();
      m.frame = done ? 0 : requestAnimationFrame(tick);
    };
    m.frame = requestAnimationFrame(tick);
  }, [draw]);

  useEffect(() => {
    setHasToken(Boolean(getToken()));
  }, [pathname]);

  useEffect(() => {
    const m = motion.current;
    current.current = active;
    if (active >= 0) setHover(active);
    if (m.down || !hasToken) return;
    m.goal = center(active >= 0 ? active : 0);
    if (!m.ready) {
      m.x = m.goal;
      m.ready = true;
      draw();
    }
    run();
  }, [active, center, draw, run, hasToken]);

  useEffect(() => {
    if (!hasToken) return;
    const m = motion.current;
    const observer = new ResizeObserver(() => {
      m.goal = m.x = center(current.current >= 0 ? current.current : 0);
      m.v = 0;
      draw();
    });
    if (bar.current) observer.observe(bar.current);
    return () => observer.disconnect();
  }, [center, draw, hasToken]);

  useEffect(() => {
    const m = motion.current;
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, []);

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

  const select = (i: number) => {
    setHover(i);
    motion.current.goal = center(i);
    run();
    if (i !== active) router.push(items[i].href);
  };

  const follow = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const local = ((e.clientX - rect.left) / rect.width) * e.currentTarget.clientWidth;
    const x = Math.max(center(0), Math.min(center(items.length - 1), local));
    const i = Math.max(
      0,
      Math.min(items.length - 1, Math.floor((local - PAD) / step()))
    );
    motion.current.goal = x;
    run();
    if (i !== hover) navigator.vibrate?.(8);
    setHover(i);
    return i;
  };

  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || motion.current.down) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    motion.current.down = true;
    setPressed(true);
    follow(e);
  };

  const up = (e: PointerEvent<HTMLElement>) => {
    if (!motion.current.down) return;
    const i = follow(e);
    motion.current.down = false;
    setPressed(false);
    select(i);
  };

  const cancel = () => {
    if (!motion.current.down) return;
    motion.current.down = false;
    setPressed(false);
    setHover(active >= 0 ? active : 0);
    motion.current.goal = center(active >= 0 ? active : 0);
    run();
  };

  const shown = pressed ? hover : active;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 px-3 md:hidden ${className}`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="gn" data-press={pressed || undefined}>
        <style>{css}</style>
        <nav
          ref={bar}
          aria-label="Navigasi utama"
          className="gn-bar"
          onPointerDown={down}
          onPointerMove={(e) => motion.current.down && follow(e)}
          onPointerUp={up}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="gn-glass">
            <svg aria-hidden="true">
              <path ref={area} fill="color-mix(in srgb, var(--text) 10%, transparent)" />
              <path ref={line} className="gn-line" />
            </svg>
          </div>
          <ul
            className="gn-list"
            style={{ gridTemplateColumns: `repeat(${items.length},1fr)` }}
          >
            {items.map((item, index) => {
              const Icon = item.icon;
              const badge =
                item.badgeKey === 'dm-unread' && dmUnread > 0 ? dmUnread : 0;
              return (
                <li key={item.href}>
                  <button
                    type="button"
                    className="gn-tab"
                    data-on={index === shown || undefined}
                    aria-current={index === active ? 'page' : undefined}
                    aria-label={
                      badge > 0
                        ? `${item.label}, ${badge} pesan belum dibaca`
                        : undefined
                    }
                    onClick={(e) => e.detail === 0 && select(index)}
                  >
                    <Icon aria-hidden="true" strokeWidth={1.9} />
                    {badge > 0 && (
                      <i className="gn-badge" aria-hidden="true">
                        {badge > 99 ? '99+' : badge}
                      </i>
                    )}
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div ref={lens} className="gn-lens" />
        </nav>
      </div>
    </div>
  );
}
