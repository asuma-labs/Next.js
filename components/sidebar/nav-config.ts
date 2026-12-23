import {
  Activity,
  Bot,
  ChartCandlestick,
  Code2,
  ArrowUpRight,
  Download,
  Github,
  LayoutDashboard,
  MessageCircle,
  Palette,
  Settings,
  ShieldCheck,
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
      label: 'Utama',
      items: [{ href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard }],
    },
    {
      label: 'Komunitas',
      items: [
        {
          href: '/dashboard/chat',
          label: 'Chat',
          icon: MessageCircle,
          badgeKey: 'dm-unread',
        },
      ],
    },
    {
      label: 'Layanan',
      items: [
        { href: '/dashboard/billing', label: 'Upgrade', icon: ArrowUpRight },
        { href: '/trading', label: 'Trading', icon: ChartCandlestick },
      ],
    },
    {
      label: 'Bot',
      items: [
        { href: '/dashboard/bot', label: 'Bot WhatsApp', icon: Bot },
      ],
    },
    {
      label: 'Sistem',
      items: [{ href: '/status', label: 'Status sistem', icon: Activity }],
    },
    {
      label: 'Alat developer',
      items: [
        { href: '/dashboard/downloader', label: 'Pengunduh', icon: Download },
        { href: '/developer', label: 'Developer', icon: Code2 },
      ],
    },
    {
      label: 'Akun',
      items: [{ href: '/settings', label: 'Pengaturan', icon: Settings }],
    },
  ],
};

export const settingsNav: SidebarConfig = {
  ariaLabel: 'Menu pengaturan',
  contextLabel: 'Pengaturan',
  sections: [
    {
      label: 'Pengaturan akun',
      items: [
        { href: '/settings', label: 'Umum', icon: Settings },
        { href: '/settings/profile', label: 'Profil', icon: User },
      ],
    },
    {
      label: 'Keamanan',
      items: [
        { href: '/settings/security', label: 'Keamanan & sesi', icon: ShieldCheck },
      ],
    },
    {
      label: 'Preferensi',
      items: [
        { href: '/settings/appearance', label: 'Tampilan', icon: Palette },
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
      label: 'Sumber daya',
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
      label: 'Akun',
      items: [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/settings', label: 'Pengaturan', icon: Settings },
      ],
    },
  ],
};
