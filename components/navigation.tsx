'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sparkles, Github } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);
/*const isDashboardPage = pathname === '/dashboard' || pathname.match(/^\/[^\/]+$/);
if (isDashboardPage) {
  return null;
}*/
  const navLinks = [
    { href: '/', label: 'Beranda' },
    { href: '/about', label: 'Tentang' },
  ];

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300${isScrolled ? 'bg-[var(--surface)] border-b border-[var(--border)] shadow-sm' : 'bg-transparent'}`}
    >
      <nav className="max-w-7xl mx-auto px-6 h-16 flex flex-row items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="hidden sm:block">Asuma</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link key={link.href} href={link.href}
                className={`px-4 py-2 rounded-full font-medium transition-colors text-sm${isActive ? 'bg-[var(--surface-hover)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}>
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden md:flex items-center px-4 py-2 rounded-full font-medium text-sm transition-colors bg-[#2563EB] text-white hover:bg-[#1D4ED8]">
            Login
          </Link>
          <a href="https://github.com/asuma-labs/Next.js/tree/main" target="_blank" rel="noreferrer" className="text-[var(--muted)] hover:text-[var(--text)] transition-colors">
            <Github className="w-5 h-5" />
          </a>
          <ThemeToggle />
          <button className="md:hidden p-2 rounded-lg text-[var(--muted)] hover:bg-[var(--surface-hover)] transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[var(--surface)] border-t border-[var(--border)] shadow-xl">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col space-y-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}
                  className={`px-4 py-3 rounded-xl font-medium transition-colors${isActive ? 'bg-[var(--surface-hover)] text-[var(--text)]' : 'text-[var(--muted)] hover:bg-[var(--surface-hover)]'}`}
                  onClick={() => setIsMobileMenuOpen(false)}>
                  {link.label}
                </Link>
              );
            })}
            <Link href="/login" 
              className="px-4 py-3 rounded-xl font-medium transition-colors bg-[#2563EB] text-white mt-4"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Login
            </Link>
          </div>
        </div>
      )}
    </motion.header>
  );
}
