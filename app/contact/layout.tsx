import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Kontak',
  description: 'Hubungi Asuma untuk pertanyaan, laporan masalah, atau usulan fitur melalui WhatsApp, email, atau formulir kontak.',
  path: '/contact',
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
