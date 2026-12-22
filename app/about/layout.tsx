import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Tentang Asuma',
  description: 'AsumaBot itu bot WhatsApp buatan Ditss sendirian: perintah grup, downloader, game, chat, dan dashboard web. Ini cerita dan isinya.',
  path: '/about',
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
