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
