import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Tentang Asuma',
  description: 'Kenali Asuma, bot WhatsApp untuk grup dan chat harian dengan downloader media, game, chat antar pengguna, dashboard, dan simulator trading.',
  path: '/about',
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
