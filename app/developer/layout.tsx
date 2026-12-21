import { SidebarShell } from '@/components/sidebar/SidebarShell';

export default function DeveloperLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarShell variant="developer" logoutMode="if-token">
      {children}
    </SidebarShell>
  );
}
