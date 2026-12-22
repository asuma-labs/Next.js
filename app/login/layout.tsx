import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Masuk',
  description:
    'Masuk ke AsumaBot dengan username atau nomor WhatsApp dan password, atau kode OTP WhatsApp. Akses dashboard, chat, dan simulator trading dari satu akun.',
  path: '/login',
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
