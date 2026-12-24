import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Founder: Ditss',
    description:
      'Ditss adalah founder Asuma, dengan fokus pada aplikasi web, backend API, dan bot WhatsApp.',
    path: '/about/ditss',
  }),
  title: { absolute: 'Founder: Ditss | AsumaBot' },
};

export default function AboutDitssLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
