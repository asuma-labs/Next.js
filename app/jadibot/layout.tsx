import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Clone Bot - Asuma Bot',
  description: 'Dapatkan bot WhatsApp pribadi gratis dengan pairing code. Clone dari bot utama Asuma dan hubungkan langsung ke WhatsApp kamu.',
  openGraph: {
    title: 'Clone Bot - Asuma Bot',
    description: 'Dapatkan bot WhatsApp pribadi gratis dengan pairing code. Clone dari bot utama Asuma dan hubungkan langsung ke WhatsApp kamu.',
    url: 'https://asuma.my.id/jadibot',
  },
  alternates: {
    canonical: 'https://asuma.my.id/jadibot',
  },
};

export default function JadibotLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
