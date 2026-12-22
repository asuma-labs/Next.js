import type { Metadata } from 'next';
import { noIndex } from '@/lib/seo';

export const metadata: Metadata = noIndex;

import { SidebarShell } from '@/components/sidebar/SidebarShell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <SidebarShell variant="dashboard">{children}</SidebarShell>;
}
