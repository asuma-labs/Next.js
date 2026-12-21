'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Bot, Download, CreditCard, Settings, ChevronLeft, Menu, X, LogOut, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/bot', label: 'WhatsApp Bot', icon: Bot },
    { href: '/dashboard/downloader', label: 'Downloader', icon: Download },
    { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  ];

  return (
    <>
      <div className="md:hidden fixed top-4 left-4 z-40">
        <button onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-2.5 rounded-xl bg-[#101112] border border-[#25272A] shadow-lg text-[#F7F8F8] hover:bg-[#17181A] transition-all">
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
      {isMobileOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="md:hidden fixed inset-0 bg-[#101112] z-40"
          onClick={() => setIsMobileOpen(false)} 
        />
      )}
      </AnimatePresence>

      <aside className={`fixed top-0 left-0 h-screen z-50 border-r border-[#25272A] bg-[#08090A] flex flex-col justify-between transition-all duration-300 ease-in-out${isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'}
        ${isCollapsed ? 'md:w-20' : 'md:w-64'}`}>
        <div className="flex flex-col h-full">
           <div className={`flex items-center h-16 border-b border-[#25272A] px-4 shrink-0 transition-opacity${isCollapsed ? 'md:justify-center' : 'justify-between'}`}>
             <Link href="/" className={`flex items-center gap-2 font-bold text-xl tracking-tight${isCollapsed ? 'md:hidden' : ''}`}>
               <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-[#F7F8F8] flex items-center justify-center shrink-0">
                 <Sparkles className="w-4 h-4" />
               </div>
               <span>Asuma Bot</span>
             </Link>
             {isCollapsed && (
               <Link href="/" className="hidden md:flex w-8 h-8 rounded-lg bg-[#2563EB] text-[#F7F8F8] items-center justify-center shrink-0">
                 <Sparkles className="w-4 h-4" />
               </Link>
             )}
             <button onClick={() => setIsCollapsed(!isCollapsed)}
               className="hidden md:flex p-2 rounded-lg hover:bg-[#17181A] text-[#8A8F98] transition-all">
               <ChevronLeft className={`w-4 h-4 transition-transform duration-300${isCollapsed ? 'rotate-180' : ''}`} />
             </button>
           </div>
          
           <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1.5 scrollbar-none">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} onClick={() => setIsMobileOpen(false)}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group${isActive ? 'bg-[#17181A] text-[#F7F8F8]' : 'text-[#8A8F98] hover:bg-[#101112] hover:text-[#F7F8F8]'}`}>
                  {isActive && <motion.div layoutId="sidebar-active" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#2563EB] rounded-r-full" />}
                  <Icon className={`w-5 h-5 shrink-0 transition-colors${isActive ? 'text-[#F7F8F8]' : 'text-[#8A8F98] group-hover:text-[#F7F8F8]'}`} />
                  <span className={`whitespace-nowrap transition-all duration-300${isCollapsed ? 'md:opacity-0 md:w-0 overflow-hidden' : 'opacity-100'}`}>
                    {item.label}
                  </span>
                  {isCollapsed && (
                    <div className="hidden md:block absolute left-full ml-2 px-2.5 py-1.5 bg-[#101112] text-[#F7F8F8] text-xs font-medium rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 whitespace-nowrap z-50 shadow-xl border border-[#25272A]">
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
           </div>

           <div className="p-4 border-t border-[#25272A] shrink-0">
             <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#17181A] transition-colors cursor-pointer group">
               <div className="w-10 h-10 rounded-full bg-[#17181A] flex items-center justify-center shrink-0 font-bold border border-[#25272A]">
                 U
               </div>
               <div className={`flex flex-col min-w-0 transition-all duration-300${isCollapsed ? 'md:opacity-0 md:w-0 overflow-hidden' : 'opacity-100'}`}>
                 <span className="text-sm font-semibold truncate leading-tight">User Name</span>
                 <span className="text-xs text-[#8A8F98] truncate leading-tight">Free Plan</span>
               </div>
               <LogOut className={`w-4 h-4 text-[#8A8F98] group-hover:text-[#F7F8F8] transition-colors ml-auto${isCollapsed ? 'md:hidden' : 'block'}`} />
             </div>
           </div>
        </div>
      </aside>
    </>
  );
}
