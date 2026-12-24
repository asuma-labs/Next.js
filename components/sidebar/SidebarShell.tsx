'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { AppSidebar } from './AppSidebar';
import { GlassNav } from '@/components/GlassNav';
import { ThemeToggle } from '@/components/ThemeToggle';
import { IconButton } from '@/components/ui';
import { navEntryForPath } from '@/lib/nav';
import {
  dashboardNav,
  developerNav,
  settingsNav,
  type SidebarConfig,
} from './nav-config';

const CONFIGS: Record<string, SidebarConfig> = {
  dashboard: dashboardNav,
  settings: settingsNav,
  developer: developerNav,
};

export function SidebarShell({
  variant,
  logoutMode = 'always',
  children,
}: {
  variant: 'dashboard' | 'settings' | 'developer';
  logoutMode?: 'always' | 'if-token';
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? '';
  const [mobileOpen, setMobileOpen] = useState(false);
  const isChat =
    variant === 'dashboard' &&
    (pathname === '/dashboard/chat' ||
      pathname.startsWith('/dashboard/chat/') ||
      pathname === '/dashboard/dm' ||
      pathname.startsWith('/dashboard/dm/'));

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  const sidebar = (
    <AppSidebar
      config={CONFIGS[variant]}
      logoutMode={logoutMode}
      mobileOpen={mobileOpen}
      onMobileOpenChange={setMobileOpen}
    />
  );

  if (isChat) {
    return (
      <div className="h-dvh overflow-hidden bg-[var(--bg)] text-[var(--text)]">
        {sidebar}
        <main className="h-dvh transition-all duration-300 md:ml-20 lg:ml-64">
          {children}
        </main>
      </div>
    );
  }

  const currentLabel =
    navEntryForPath(pathname)?.label ?? CONFIGS[variant].contextLabel;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {sidebar}
      <div className="transition-all duration-300 md:ml-20 lg:ml-64">
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md md:hidden">
          <div className="flex h-14 items-center gap-1.5 px-3 pt-[env(safe-area-inset-top)]">
            <IconButton
              label="Buka menu"
              aria-expanded={mobileOpen}
              aria-controls="app-sidebar"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <Link
              href="/"
              aria-label="Asuma, ke beranda"
              className="flex min-w-0 items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)]"
            >
              <Image
                src="/icons/android-chrome-192x192.png"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 rounded-lg border border-[var(--border)] object-cover"
              />
              <span className="min-w-0 leading-tight">
                <span className="block truncate font-[family-name:var(--font-archivo)] text-sm font-bold tracking-tight">
                  {currentLabel}
                </span>
                <span className="block text-[11px] text-[var(--muted)]">
                  Asuma
                </span>
              </span>
            </Link>
            <span className="ml-auto">
              <ThemeToggle />
            </span>
          </div>
        </header>
        <main className="px-4 pb-32 pt-6 md:p-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
      <GlassNav hidden={mobileOpen} />
    </div>
  );
}
