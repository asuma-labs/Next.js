'use client';

import { usePathname } from 'next/navigation';
import { AppSidebar } from './AppSidebar';
import { GlassNav } from '@/components/GlassNav';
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

/**
 * Kerangka layout bersama untuk area bersidebar kontekstual.
 * Konfigurasi dipilih di sisi client (ikon Lucide adalah komponen,
 * tidak bisa diteruskan dari server layout), jadi layout cukup
 * menyebut variannya dan sidebar berubah mengikuti route group.
 */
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
  // Chat adalah aplikasi pesan layar penuh: lewati padding + max-width
  // dashboard yang membuatnya terasa seperti kartu ngambang.
  const isChat =
    variant === 'dashboard' &&
    (pathname === '/dashboard/chat' ||
      pathname.startsWith('/dashboard/chat/') ||
      pathname === '/dashboard/dm' ||
      pathname.startsWith('/dashboard/dm/'));
  if (isChat) {
    return (
      <div className="h-dvh overflow-hidden bg-[var(--bg)] text-[var(--text)]">
        <AppSidebar config={CONFIGS[variant]} logoutMode={logoutMode} />
        <main className="h-dvh w-full transition-all duration-300 md:ml-20 lg:ml-64">
          {children}
        </main>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <AppSidebar config={CONFIGS[variant]} logoutMode={logoutMode} />
      <main className="w-full transition-all duration-300 md:ml-20 lg:ml-64 px-4 pt-20 pb-32 md:p-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
      <GlassNav />
    </div>
  );
}
