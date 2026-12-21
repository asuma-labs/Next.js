import {
  Activity,
  Bot,
  Code2,
  CreditCard,
  Download,
  Github,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Palette,
  Settings,
  ShieldCheck,
  TrendingUp,
  User,
  type LucideIcon,
} from 'lucide-react';

/**
 * Konfigurasi navigasi sidebar kontekstual.
 * Satu komponen AppSidebar membaca konfigurasi ini; tiap area route
 * (dashboard/settings/developer) punya konfigurasinya sendiri.
 * Hanya route yang benar-benar ada yang boleh masuk sini.
 */
export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  external?: boolean;
  /** Kunci badge dinamis yang diisi AppSidebar (mis. unread DM). */
  badgeKey?: 'dm-unread';
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export interface SidebarConfig {
  /** Label aria untuk <nav>. */
  ariaLabel: string;
  /** Teks kecil di bawah logo, penanda konteks area. */
  contextLabel: string;
  sections: NavSection[];
}

export const dashboardNav: SidebarConfig = {
  ariaLabel: 'Menu dashboard',
  contextLabel: 'Dashboard',
  sections: [
    {
      label: 'Overview',
      items: [{ href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard }],
    },
    {
      label: 'Komunitas',
      items: [
        { href: '/dashboard/chat', label: 'Chat Global', icon: MessageCircle },
        {
          href: '/dashboard/dm',
          label: 'Pesan',
          icon: Mail,
          badgeKey: 'dm-unread',
        },
      ],
    },
    {
      label: 'Management',
      items: [
        { href: '/dashboard/billing', label: 'Tagihan', icon: CreditCard },
        { href: '/trading', label: 'Trading', icon: TrendingUp },
      ],
    },
    {
      label: 'Bot Management',
      items: [
        { href: '/dashboard/bot', label: 'Bot WhatsApp', icon: Bot },
      ],
    },
    {
      label: 'Analytics',
      items: [{ href: '/status', label: 'Status sistem', icon: Activity }],
    },
    {
      label: 'Developer Tools',
      items: [
        { href: '/dashboard/downloader', label: 'Pengunduh', icon: Download },
        { href: '/developer', label: 'Developer', icon: Code2 },
      ],
    },
    {
      label: 'Account',
      items: [{ href: '/settings', label: 'Pengaturan', icon: Settings }],
    },
  ],
};

export const settingsNav: SidebarConfig = {
  ariaLabel: 'Menu pengaturan',
  contextLabel: 'Settings',
  sections: [
    {
      label: 'Account Settings',
      items: [
        { href: '/settings', label: 'General', icon: Settings },
        { href: '/settings/profile', label: 'Profile', icon: User },
      ],
    },
    {
      label: 'Security',
      items: [
        { href: '/settings/security', label: 'Keamanan & sesi', icon: ShieldCheck },
      ],
    },
    {
      label: 'Preferences',
      items: [
        { href: '/settings/appearance', label: 'Appearance', icon: Palette },
      ],
    },
    {
      label: 'Lainnya',
      items: [
        { href: '/dashboard', label: 'Kembali ke Dashboard', icon: LayoutDashboard },
      ],
    },
  ],
};

export const developerNav: SidebarConfig = {
  ariaLabel: 'Menu developer',
  contextLabel: 'Developer',
  sections: [
    {
      label: 'Developer',
      items: [{ href: '/developer', label: 'Ringkasan', icon: Code2 }],
    },
    {
      label: 'Resources',
      items: [
        { href: '/status', label: 'Status sistem', icon: Activity },
        {
          href: 'https://github.com/asuma-labs',
          label: 'GitHub',
          icon: Github,
          external: true,
        },
      ],
    },
    {
      label: 'Account',
      items: [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/settings', label: 'Pengaturan', icon: Settings },
      ],
    },
  ],
};
