import { SidebarShell } from '@/components/sidebar/SidebarShell';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SidebarShell variant="settings">{children}</SidebarShell>;
}
