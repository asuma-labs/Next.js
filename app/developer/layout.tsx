import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Developer',
  description:
    'Dokumentasi developer Asuma: status API publik dan ketersediaan akses API untuk pihak luar.',
  path: '/developer',
});

import { SidebarShell } from '@/components/sidebar/SidebarShell';

export default function DeveloperLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarShell variant="developer" logoutMode="if-token">
      {children}
    </SidebarShell>
  );
}
