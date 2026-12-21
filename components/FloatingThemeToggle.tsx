'use client';

import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';

/**
 * Toggle melayang untuk halaman tanpa header/sidebar sendiri.
 * Halaman yang sudah punya toggle di header/sidebar disembunyikan
 * di sini supaya tidak dobel.
 */
export function FloatingThemeToggle() {
  const pathname = usePathname() ?? '';

  const hasOwnToggle =
    pathname === '/' ||
    pathname === '/jadibot' ||
    pathname === '/trading' ||
    pathname === '/dashboard' ||
    pathname.startsWith('/dashboard/');

  if (hasOwnToggle) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 rounded-md bg-[var(--surface)] shadow-lg">
      <ThemeToggle />
    </div>
  );
}
