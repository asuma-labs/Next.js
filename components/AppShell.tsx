"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  TrendingUp, 
  Gamepad2, 
  User, 
  Menu, 
  X, 
  Wallet,
  LogOut 
} from "lucide-react";
import { removeToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

const NAV_ITEMS = [
  { name: "Beranda", href: "/dashboard", icon: Home },
  { name: "Trading", href: "/trading", icon: TrendingUp },
  { name: "Games", href: "/games", icon: Gamepad2 },
  { name: "Profil", href: "/profile", icon: User },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    removeToken();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#08090A] text-[#F7F8F8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-[#25272A] bg-[#101112] fixed h-full z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center font-bold">A</div>
          <span className="text-xl font-bold tracking-tight">Asuma<span className="text-[#7FB2F0]">.id</span></span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all${                pathname === item.href 
                  ? "bg-[#2563EB] text-[#F7F8F8] shadow-lg" 
                  : "text-[#8A8F98] hover:bg-[#17181A] hover:text-[#F7F8F8]"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-[#25272A]">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header & Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-30 bg-[#101112] border-b border-[#25272A] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#2563EB] flex items-center justify-center font-bold text-sm">A</div>
            <span className="font-bold">Asuma</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-[#8A8F98]">
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-14 bg-[#101112] z-20 p-4 space-y-2 animate-in slide-in-from-top-5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-4 rounded-xl transition-all${
                  pathname === item.href ? "bg-[#2563EB] text-[#F7F8F8]" : "text-[#8A8F98]"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>            ))}
            <button 
              onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-4 w-full rounded-xl text-red-400 bg-red-500/10 mt-4"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Keluar</span>
            </button>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-7xl mx-auto w-full">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#101112] border-t border-[#25272A] px-6 py-3 flex justify-between items-center z-40 safe-area-pb">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center gap-1 transition-colors${
                pathname === item.href ? "text-[#7FB2F0]" : "text-[#8A8F98]"
              }`}
            >
              <item.icon className={`w-6 h-6${pathname === item.href ? "fill-current" : ""}`} />
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
