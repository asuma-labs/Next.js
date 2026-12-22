import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Status Layanan',
  description: 'Periksa kondisi layanan Asuma dan uptime server, diperbarui setiap 60 detik.',
  path: '/status',
});

export default function StatusLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
