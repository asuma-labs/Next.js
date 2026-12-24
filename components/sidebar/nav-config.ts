import { navEntries, type NavEntry, type NavKey } from "@/lib/nav";

export type NavItem = NavEntry;

export interface NavSection {
  label: string;
  items: NavItem[];
}

export interface SidebarConfig {
  ariaLabel: string;
  contextLabel: string;
  sections: NavSection[];
}

function section(label: string, keys: NavKey[]): NavSection {
  return { label, items: navEntries(keys) };
}

export const dashboardNav: SidebarConfig = {
  ariaLabel: "Menu dashboard",
  contextLabel: "Dashboard",
  sections: [
    section("Utama", ["dashboard"]),
    section("Komunitas", ["chat"]),
    section("Layanan", ["upgrade", "trading"]),
    section("Bot", ["bot"]),
    section("Sistem", ["status"]),
    section("Alat developer", ["downloader", "developer"]),
    section("Akun", ["settings"]),
  ],
};

export const settingsNav: SidebarConfig = {
  ariaLabel: "Menu pengaturan",
  contextLabel: "Pengaturan",
  sections: [
    section("Pengaturan akun", ["settings", "profile"]),
    section("Keamanan", ["security"]),
    section("Preferensi", ["appearance"]),
    section("Lainnya", ["dashboard"]),
  ],
};

export const developerNav: SidebarConfig = {
  ariaLabel: "Menu developer",
  contextLabel: "Developer",
  sections: [
    section("Developer", ["developer"]),
    section("Sumber daya", ["status", "github"]),
    section("Akun", ["dashboard", "settings"]),
  ],
};
