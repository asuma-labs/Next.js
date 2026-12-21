/**
 * Sidebar dashboard lama kini diarahkan ke sistem sidebar kontekstual
 * di components/sidebar/ agar tidak ada dua implementasi.
 */
import { AppSidebar } from './sidebar/AppSidebar';
import { dashboardNav } from './sidebar/nav-config';

export function Sidebar() {
  return <AppSidebar config={dashboardNav} />;
}
