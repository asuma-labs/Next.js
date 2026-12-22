import type { Metadata } from 'next';
import { noIndex } from '@/lib/seo';

export const metadata: Metadata = noIndex;

import { SidebarShell } from '@/components/sidebar/SidebarShell';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SidebarShell variant="settings">{children}</SidebarShell>;
}
