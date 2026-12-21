'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Bot, Download, CreditCard, ChevronLeft, Menu, X, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { removeToken } from '@/lib/auth';

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { href: '/dashboard/bot', label: 'Bot WhatsApp', icon: Bot },
    { href: '/dashboard/downloader', label: 'Pengunduh', icon: Download },
    { href: '/dashboard/billing', label: 'Tagihan', icon: CreditCard },
  ];

  const handleLogout = () => {
    removeToken();
    setIsMobileOpen(false);
    router.push('/login');
  };

  return (
    <>
      <div className="md:hidden fixed top-4 left-4 z-40">
        <button
          type="button"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label={isMobileOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={isMobileOpen}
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
        className={`fixed top-0 left-0 h-screen z-50 border-r border-[var(--border)] bg-[var(--bg)] flex flex-col justify-between transition-all duration-300 ease-in-out ${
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
              className={`flex items-center gap-2.5 rounded-lg font-[family-name:var(--font-archivo)] font-bold text-xl tracking-tight text-[var(--text)] ${focusRing} ${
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
              <span className={isCollapsed ? 'md:hidden' : 'md:hidden lg:inline'}>Asuma</span>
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
            aria-label="Menu dashboard"
            className={`flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1.5 ${isCollapsed ? 'md:pt-14' : ''}`}
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  title={isCollapsed ? item.label : undefined}
                  className={`relative flex min-h-11 items-center md:justify-center ${isCollapsed ? '' : 'lg:justify-start'} gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors group ${focusRing} ${
                    isActive
                      ? 'bg-[var(--surface-hover)] text-[var(--text)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
                  }`}
                >
                  {isActive && (
                    <motion.div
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
                    className={`whitespace-nowrap transition-all duration-300 ${
                      isCollapsed ? 'md:hidden' : 'md:hidden lg:inline'
                    }`}
                  >
                    {item.label}
                  </span>
                  {isCollapsed && (
                    <span className="hidden md:block absolute left-full ml-2 px-2.5 py-1.5 bg-[var(--surface)] text-[var(--text)] text-xs font-medium rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 border border-[var(--border)]">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[var(--border)] shrink-0 space-y-2">
            <div
              className={`flex items-center gap-3 px-2 min-h-11 ${
                isCollapsed ? 'md:justify-center' : 'justify-between md:justify-center lg:justify-between'
              }`}
            >
              <span className={`text-sm font-medium text-[var(--muted)] ${isCollapsed ? 'md:hidden' : 'md:hidden lg:inline'}`}>
                Tema
              </span>
              <ThemeToggle />
            </div>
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
              <span className={isCollapsed ? 'md:hidden' : 'md:hidden lg:inline'}>Keluar</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
