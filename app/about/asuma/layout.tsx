import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Mengenal Asuma',
    description:
      'Asuma adalah bot WhatsApp untuk moderasi grup, downloader media, game, chat antar pengguna, dashboard, dan simulator trading.',
    path: '/about/asuma',
  }),
  title: { absolute: 'Mengenal Asuma | AsumaBot' },
};

export default function AboutAsumaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
