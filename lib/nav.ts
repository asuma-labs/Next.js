import {
  Activity,
  ArrowUpRight,
  Bot,
  ChartCandlestick,
  Code2,
  Download,
  Github,
  Home,
  Info,
  LayoutDashboard,
  LayoutGrid,
  MessageCircle,
  Palette,
  Settings,
  ShieldCheck,
  User,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

export type NavKey =
  | "dashboard"
  | "chat"
  | "trading"
  | "upgrade"
  | "profile"
  | "bot"
  | "downloader"
  | "status"
  | "settings"
  | "developer"
  | "security"
  | "appearance"
  | "github"
  | "home"
  | "features"
  | "about"
  | "register";

export interface NavEntry {
  key: NavKey;
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  activePrefixes?: string[];
  badgeKey?: "dm-unread";
  external?: boolean;
}

export const NAV: Record<NavKey, NavEntry> = {
  dashboard: {
    key: "dashboard",
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  chat: {
    key: "chat",
    href: "/dashboard/chat",
    label: "Chat",
    icon: MessageCircle,
    activePrefixes: ["/dashboard/chat", "/dashboard/dm"],
    badgeKey: "dm-unread",
  },
  trading: {
    key: "trading",
    href: "/trading",
    label: "Trading",
    icon: ChartCandlestick,
  },
  upgrade: {
    key: "upgrade",
    href: "/dashboard/billing",
    label: "Upgrade",
    icon: ArrowUpRight,
  },
  profile: {
    key: "profile",
    href: "/settings/profile",
    label: "Profil",
    icon: User,
  },
  bot: {
    key: "bot",
    href: "/dashboard/bot",
    label: "Bot",
    icon: Bot,
  },
  downloader: {
    key: "downloader",
    href: "/dashboard/downloader",
    label: "Pengunduh",
    icon: Download,
  },
  status: {
    key: "status",
    href: "/status",
    label: "Status",
    icon: Activity,
  },
  settings: {
    key: "settings",
    href: "/settings",
    label: "Pengaturan",
    icon: Settings,
    exact: true,
  },
  developer: {
    key: "developer",
    href: "/developer",
    label: "Developer",
    icon: Code2,
    exact: true,
  },
  security: {
    key: "security",
    href: "/settings/security",
    label: "Keamanan & sesi",
    icon: ShieldCheck,
  },
  appearance: {
    key: "appearance",
    href: "/settings/appearance",
    label: "Tampilan",
    icon: Palette,
  },
  github: {
    key: "github",
    href: "https://github.com/asuma-labs",
    label: "GitHub",
    icon: Github,
    external: true,
  },
  home: {
    key: "home",
    href: "/",
    label: "Beranda",
    icon: Home,
    exact: true,
  },
  features: {
    key: "features",
    href: "/#fitur",
    label: "Fitur",
    icon: LayoutGrid,
    activePrefixes: [],
  },
  about: {
    key: "about",
    href: "/about",
    label: "Tentang",
    icon: Info,
  },
  register: {
    key: "register",
    href: "/register",
    label: "Register",
    icon: UserPlus,
    exact: true,
  },
};

export function navEntries(keys: NavKey[]): NavEntry[] {
  return keys.map((key) => NAV[key]);
}

export function isNavActive(pathname: string, entry: NavEntry): boolean {
  if (entry.external) return false;
  if (entry.activePrefixes) {
    return entry.activePrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
  }
  if (entry.exact) return pathname === entry.href;
  return pathname === entry.href || pathname.startsWith(`${entry.href}/`);
}

const APP_KEYS: NavKey[] = [
  "dashboard",
  "chat",
  "trading",
  "upgrade",
  "profile",
  "bot",
  "downloader",
  "status",
  "settings",
  "developer",
  "security",
  "appearance",
];

export function navEntryForPath(pathname: string): NavEntry | undefined {
  return APP_KEYS.map((key) => NAV[key])
    .filter((entry) => isNavActive(pathname, entry))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
