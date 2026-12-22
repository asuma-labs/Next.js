import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Kontak',
  description: 'Mau tanya, lapor error, atau usul fitur AsumaBot? Hubungi lewat halaman ini atau WhatsApp admin, dibalas langsung sama pembuatnya.',
  path: '/contact',
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
