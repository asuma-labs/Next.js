import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Masuk',
  description:
    'Masuk ke AsumaBot pakai username atau nomor WhatsApp dan password, atau kode OTP dari WhatsApp. Dashboard, chat, dan trading simulator nunggu di dalam.',
  path: '/login',
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
