'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, ChevronLeft, ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { apiFetch, getToken, removeToken } from '@/lib/auth';
import type { NavItem, SidebarConfig } from './nav-config';

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';

function isItemActive(pathname: string, item: NavItem): boolean {
  if (item.external) return false;
  if (item.href === '/dashboard' || item.href === '/settings' || item.href === '/developer') {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Sidebar generik untuk semua area (dashboard/settings/developer).
 * Perilaku sama, isi mengikuti konfigurasi nav per route group:
 * accordion per section, section berisi route aktif otomatis terbuka,
 * icon rail di breakpoint md / saat diciutkan, drawer di mobile.
 */
export function AppSidebar({
  config,
  logoutMode = 'always',
}: {
  config: SidebarConfig;
  /** 'always' area akun, 'if-token' area publik seperti developer. */
  logoutMode?: 'always' | 'if-token';
}) {
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [dmUnread, setDmUnread] = useState(0);

  const activeSectionLabel = useMemo(() => {
    const section = config.sections.find((s) =>
      s.items.some((item) => isItemActive(pathname, item))
    );
    return section?.label ?? config.sections[0]?.label;
  }, [config, pathname]);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  // Section berisi halaman aktif selalu terbuka saat pindah route.
  useEffect(() => {
    if (activeSectionLabel) {
      setOpenSections((prev) => ({ ...prev, [activeSectionLabel]: true }));
    }
  }, [activeSectionLabel]);

  useEffect(() => {
    setHasToken(Boolean(getToken()));
  }, [pathname]);

  // Drawer mobile: Escape menutup, sama seperti klik backdrop.
  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isMobileOpen]);

  // Badge unread DM: ambil sekali saat mount, sesudahnya halaman DM yang
  // mengabari lewat event. Tanpa polling.
  const hasDmBadge = config.sections.some((s) =>
    s.items.some((item) => item.badgeKey === 'dm-unread')
  );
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

  const showLogout = logoutMode === 'always' || hasToken;

  const toggleSection = (label: string) =>
    setOpenSections((prev) => ({
      ...prev,
      [label]: !(prev[label] ?? label === activeSectionLabel),
    }));

  const handleLogout = () => {
    removeToken();
    setIsMobileOpen(false);
    router.push('/login');
  };

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = isItemActive(pathname, item);
    const className = `relative flex min-h-11 items-center md:justify-center ${
      isCollapsed ? '' : 'lg:justify-start'
    } gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors group ${focusRing} ${
      isActive
        ? 'bg-[var(--surface-hover)] text-[var(--text)]'
        : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
    }`;
    const inner = (
      <>
        {isActive && (
          <motion.span
            layoutId="sidebar-active"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#2563EB] rounded-r-full"
          />
        )}
        <Icon
          className={`w-5 h-5 shrink-0 transition-colors ${
            isActive
              ? 'text-[var(--accent-text)]'
              : 'text-[var(--muted)] group-hover:text-[var(--text)]'
          }`}
        />
        <span
          className={`flex-1 whitespace-nowrap ${
            isCollapsed ? 'md:hidden' : 'md:hidden lg:inline'
          }`}
        >
          {item.label}
        </span>
        {item.badgeKey === 'dm-unread' && dmUnread > 0 && (
          <span
            className={`inline-flex min-h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] px-1.5 text-[11px] font-bold text-white ${
              isCollapsed
                ? 'md:absolute md:right-1 md:top-1'
                : 'md:absolute md:right-1 md:top-1 lg:static'
            }`}
            aria-label={`${dmUnread} pesan belum dibaca`}
          >
            {dmUnread > 99 ? '99+' : dmUnread}
          </span>
        )}
        {item.external && (
          <ExternalLink
            className={`w-3.5 h-3.5 shrink-0 text-[var(--muted)] ${
              isCollapsed ? 'md:hidden' : 'md:hidden lg:block'
            }`}
            aria-hidden="true"
          />
        )}
        {isCollapsed && (
          <span className="hidden md:block absolute left-full ml-2 px-2.5 py-1.5 bg-[var(--surface)] text-[var(--text)] text-xs font-medium rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 border border-[var(--border)]">
            {item.label}
          </span>
        )}
      </>
    );

    if (item.external) {
      return (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          onClick={() => setIsMobileOpen(false)}
          title={isCollapsed ? item.label : undefined}
          className={className}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setIsMobileOpen(false)}
        aria-current={isActive ? 'page' : undefined}
        title={isCollapsed ? item.label : undefined}
        className={className}
      >
        {inner}
      </Link>
    );
  };

  const isChatRoute =
    pathname === '/dashboard/chat' ||
    pathname.startsWith('/dashboard/chat/') ||
    pathname === '/dashboard/dm' ||
    pathname.startsWith('/dashboard/dm/');

  return (
    <>
      {/* Di chat layar penuh tombol menu melayang ini menutupi header
          aplikasi pesan; navigasi keluar ada di menu titik tiga chat. */}
      <div className={`${isChatRoute ? 'hidden' : 'md:hidden'} fixed top-4 left-4 z-40`}>
        <button
          type="button"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label={isMobileOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={isMobileOpen}
          aria-controls="app-sidebar"
          className={`flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors ${focusRing}`}
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 bg-black/60 z-40"
            onClick={() => setIsMobileOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside
        id="app-sidebar"
        className={`fixed top-0 left-0 h-dvh z-50 border-r border-[var(--border)] bg-[var(--bg)] flex flex-col transition-all duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-20' : 'md:w-20 lg:w-64'}`}
      >
        <div className="flex flex-col h-full min-h-0">
          <div
            className={`flex items-center h-16 border-b border-[var(--border)] px-4 shrink-0 ${
              isCollapsed ? 'md:justify-center' : 'justify-between md:justify-center lg:justify-between'
            }`}
          >
            <Link
              href="/"
              aria-label="Asuma, ke beranda"
              className={`flex items-center gap-2.5 rounded-lg ${focusRing} ${
                isCollapsed ? 'md:hidden' : ''
              }`}
            >
              <Image
                src="/icons/android-chrome-192x192.png"
                alt=""
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg border border-[var(--border)] object-cover shrink-0"
              />
              <span
                className={`leading-tight ${isCollapsed ? 'md:hidden' : 'md:hidden lg:block'}`}
              >
                <span className="block font-[family-name:var(--font-archivo)] font-bold text-lg tracking-tight text-[var(--text)]">
                  Asuma
                </span>
                <span className="block font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-widest text-[var(--muted)]">
                  {config.contextLabel}
                </span>
              </span>
            </Link>
            {isCollapsed && (
              <Link
                href="/"
                aria-label="Asuma, ke beranda"
                className={`hidden md:flex rounded-lg shrink-0 ${focusRing}`}
              >
                <Image
                  src="/icons/android-chrome-192x192.png"
                  alt=""
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-lg border border-[var(--border)] object-cover"
                />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              aria-expanded={!isCollapsed}
              className={`hidden lg:flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)] text-[var(--muted)] hover:text-[var(--text)] transition-colors ${focusRing} ${
                isCollapsed ? 'lg:hidden' : ''
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {isCollapsed && (
              <button
                type="button"
                onClick={() => setIsCollapsed(false)}
                aria-label="Perluas sidebar"
                className={`hidden md:flex absolute top-[4.5rem] left-1/2 -translate-x-1/2 h-10 w-10 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)] text-[var(--muted)] hover:text-[var(--text)] transition-colors ${focusRing}`}
              >
                <ChevronLeft className="w-4 h-4 rotate-180" />
              </button>
            )}
          </div>

          <nav
            aria-label={config.ariaLabel}
            className={`flex-1 overflow-y-auto px-3 py-4 ${isCollapsed ? 'md:pt-14' : ''}`}
          >
            {config.sections.map((section) => {
              const isOpen =
                openSections[section.label] ?? section.label === activeSectionLabel;
              return (
                <div key={section.label} className="mb-1">
                  {/* Header accordion: tampil penuh di mobile & lg, ikon rail di md/collapsed */}
                  <button
                    type="button"
                    onClick={() => toggleSection(section.label)}
                    aria-expanded={isOpen}
                    className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-[var(--surface)] ${focusRing} ${
                      isCollapsed ? 'md:hidden' : 'md:hidden lg:flex'
                    }`}
                  >
                    <span className="font-[family-name:var(--font-jetbrains)] text-[11px] font-medium uppercase tracking-widest text-[var(--muted)]">
                      {section.label}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[var(--muted)] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="items"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col gap-1 pb-2 pt-0.5">
                          {section.items.map(renderItem)}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {/* Icon rail: section tertutup tetap menampilkan item sebagai ikon */}
                  {!isOpen && (
                    <div
                      className={`flex-col gap-1 pb-2 ${
                        isCollapsed ? 'hidden md:flex' : 'hidden md:flex lg:hidden'
                      }`}
                    >
                      {section.items.map(renderItem)}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[var(--border)] shrink-0 space-y-2">
            <div
              className={`flex items-center gap-3 px-2 min-h-11 ${
                isCollapsed ? 'md:justify-center' : 'justify-between md:justify-center lg:justify-between'
              }`}
            >
              <span
                className={`text-sm font-medium text-[var(--muted)] ${
                  isCollapsed ? 'md:hidden' : 'md:hidden lg:inline'
                }`}
              >
                Tema
              </span>
              <ThemeToggle />
            </div>
            {showLogout && (
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Keluar"
                title={isCollapsed ? 'Keluar' : undefined}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] transition-colors ${focusRing} ${
                  isCollapsed ? 'md:justify-center' : 'md:justify-center lg:justify-start'
                }`}
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span className={isCollapsed ? 'md:hidden' : 'md:hidden lg:inline'}>
                  Keluar
                </span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
