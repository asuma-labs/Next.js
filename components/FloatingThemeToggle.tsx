'use client';

import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';

/** Segmen route tingkat atas yang bukan halaman profil user /[username]. */
const KNOWN_TOP_LEVEL = new Set([
  'about',
  'api',
  'contact',
  'dashboard',
  'login',
  'register',
  'syarat',
  'privasi',
  'offline',
  'settings',
  'developer',
  'status',
  'trading',
  'vercel',
]);

/**
 * Toggle melayang untuk halaman tanpa header/sidebar sendiri.
 * Halaman yang sudah punya toggle di header/sidebar disembunyikan
 * di sini supaya tidak dobel. Halaman user /[username] punya toggle
 * di topbar/sidebar app shell-nya, dan toggle melayang akan menutupi
 * bottom navigation mobile di sana.
 */
export function FloatingThemeToggle() {
  const pathname = usePathname() ?? '';
  const segments = pathname.split('/').filter(Boolean);

  const isUserPage =
    segments.length === 1 && !KNOWN_TOP_LEVEL.has(segments[0]);

  const hasOwnToggle =
    pathname === '/' ||
    pathname === '/about' ||
    pathname.startsWith('/about/') ||
    pathname === '/contact' ||
    pathname === '/status' ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/syarat' ||
    pathname === '/privasi' ||
    pathname === '/trading' ||
    pathname === '/dashboard' ||
    pathname.startsWith('/dashboard/') ||
    pathname === '/settings' ||
    pathname.startsWith('/settings/') ||
    pathname === '/developer' ||
    pathname.startsWith('/developer/') ||
    isUserPage;

  if (hasOwnToggle) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 rounded-md bg-[var(--surface)] shadow-lg">
      <ThemeToggle />
    </div>
  );
}
