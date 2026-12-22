import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Tentang Asuma',
  description: 'Bot WhatsApp buat grup dan chat harian: downloader media, game, chat antar pengguna, dashboard, dan simulator trading buat belajar.',
  path: '/about',
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
