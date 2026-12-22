import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Daftar Akun',
  description:
    'Buat akun AsumaBot dengan nomor WhatsApp aktif dan username pilihan, lalu verifikasi melalui kode OTP. Akun gratis untuk mengakses dashboard dan chat.',
  path: '/register',
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
