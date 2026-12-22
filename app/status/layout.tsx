import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Status Layanan',
  description: 'Cek AsumaBot lagi online atau tidak, langsung dari servernya. Kalau bot lagi gangguan, halaman ini yang pertama jujur.',
  path: '/status',
});

export default function StatusLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
