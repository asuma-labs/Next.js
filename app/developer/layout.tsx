import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Developer',
  description:
    'Halaman developer AsumaBot: status API publik dan info buat yang mau bangun di atas Asuma. Endpoint internal tidak dibuka di sini.',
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
