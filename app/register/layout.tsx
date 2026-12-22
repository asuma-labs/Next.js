import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Daftar Akun',
  description:
    'Daftar akun AsumaBot pakai nomor WhatsApp aktif, pilih username, lalu verifikasi kode OTP. Gratis, langsung bisa pakai dashboard dan chat.',
  path: '/register',
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
