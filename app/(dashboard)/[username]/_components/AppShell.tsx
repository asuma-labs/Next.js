"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Activity,
  Bot,
  ChartCandlestick,
  Home,
  LayoutDashboard,
  LogOut,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const display =
  "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";

type AppShellProps = {
  username: string;
  displayName?: string;
  isOwner: boolean;
  /** Label halaman aktif untuk breadcrumb topbar, mis. "dashboard" / "profil". */
  pageLabel: string;
  onLogout?: () => void;
  children: ReactNode;
};

export default function AppShell({
  username,
  displayName,
  isOwner,
  pageLabel,
  onLogout,
  children,
}: AppShellProps) {
  const name = displayName || username;
  const initial = (name.trim().charAt(0) || "A").toUpperCase();

  const navItems = [
    {
      label: isOwner ? "Dashboard" : "Profil",
      href: `/${username}`,
      icon: isOwner ? LayoutDashboard : User,
      active: true,
    },
    { label: "Trading", href: "/trading", icon: ChartCandlestick, active: false },
    { label: "Bot WhatsApp", href: "/dashboard/bot", icon: Bot, active: false },
    { label: "Status sistem", href: "/status", icon: Activity, active: false },
    { label: "Beranda", href: "/", icon: Home, active: false },
  ];

  const bottomItems = isOwner
    ? navItems.slice(0, 3)
    : [
        navItems[0],
        navItems[1],
        navItems[2],
        { label: "Beranda", href: "/", icon: Home, active: false },
      ];

  return (
    <div className="flex min-h-dvh w-full bg-[var(--bg)] text-[var(--text)]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex">
        <Link
          href="/"
          className="flex h-14 items-center gap-2.5 border-b border-[var(--border)] px-5"
          aria-label="Asuma, kembali ke beranda"
        >
          <Image
            src="/icons/android-chrome-192x192.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg ring-1 ring-[var(--border)]"
          />
          <span className={`${display} text-lg`}>Asuma</span>
        </Link>

        <nav aria-label="Navigasi dashboard" className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-full px-3.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                item.active
                  ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              }`}
            >
              <item.icon
                size={18}
                className={item.active ? "text-[var(--accent-text)]" : undefined}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="space-y-1 border-t border-[var(--border)] px-3 py-3">
          <div className="flex min-h-11 items-center justify-between px-3.5">
            <span className="text-sm text-[var(--muted)]">Tema</span>
            <ThemeToggle />
          </div>
          {isOwner && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex min-h-11 w-full items-center gap-3 rounded-full px-3.5 text-left text-sm text-[var(--muted)] transition-colors hover:bg-red-500/10 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-red-400"
            >
              <LogOut size={18} aria-hidden="true" />
              Keluar
            </button>
          )}
        </div>
      </aside>

      {/* Kolom konten */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg)] px-4 lg:px-8">
          {/* Kiri: logo di mobile, breadcrumb di desktop */}
          <Link
            href="/"
            className="flex items-center gap-2.5 lg:hidden"
            aria-label="Asuma, kembali ke beranda"
          >
            <Image
              src="/icons/android-chrome-192x192.png"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg ring-1 ring-[var(--border)]"
            />
            <span className={`${display} text-lg`}>Asuma</span>
          </Link>
          <p
            className={`${mono} hidden text-xs text-[var(--muted)] lg:block`}
            aria-label={`Halaman ${pageLabel}`}
          >
            asuma <span aria-hidden="true">/</span>{" "}
            <span className="text-[var(--text)]">{pageLabel}</span>
          </p>

          {/* Kanan: toggle tema (mobile) + identitas user */}
          <div className="flex items-center gap-3">
            <span className="lg:hidden">
              <ThemeToggle />
            </span>
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB] text-sm font-bold text-white"
                aria-hidden="true"
              >
                {initial}
              </span>
              <span className="hidden leading-tight sm:block">
                <span className="block max-w-40 truncate text-sm font-semibold">
                  {name}
                </span>
                <span className={`${mono} block max-w-40 truncate text-xs text-[var(--muted)]`}>
                  @{username}
                </span>
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-28 sm:py-6 lg:px-8 lg:py-8 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Bottom navigation mobile */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-4">
          {bottomItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[11px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB] ${
                item.active
                  ? "font-semibold text-[var(--accent-text)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full ${
                  item.active ? "bg-[var(--accent-soft)]" : ""
                }`}
                aria-hidden="true"
              >
                <item.icon size={20} />
              </span>
              {item.label}
            </Link>
          ))}
          {isOwner && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[11px] text-[var(--muted)] transition-colors hover:text-red-600 dark:hover:text-red-400"
            >
              <LogOut size={20} aria-hidden="true" />
              Keluar
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
