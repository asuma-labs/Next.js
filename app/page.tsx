
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  Bot,
  Users,
  Gamepad2,
  Download,
  Search,
  Zap,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  UserCheck,
  Clock,
  TrendingUp,
  Menu,
  X,
  Send,
  Sparkles,
  Heart,
  Terminal,
  Quote,
  Star,
  BookOpen
} from 'lucide-react';

// ============================================================================
// 1. DATA & KONFIGURASI KONTEN ASUMA
// ============================================================================

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Fitur', href: '#fitur' },
  { label: 'About', href: '/about' },
  { label: 'Documentation', href: '/docs' },
  { label: 'Developer', href: '#developer' }
];

const STATS_DATA = [
  { icon: Code2, value: 100, suffix: '+', label: 'Commands', accent: 'text-emerald-400' },
  { icon: Clock, value: 24, suffix: '/7', label: 'Uptime', accent: 'text-teal-300' },
  { icon: UserCheck, value: 1000, suffix: '+', label: 'Pengguna', accent: 'text-emerald-400' },
  { icon: TrendingUp, value: 30, suffix: '+', label: 'Update/Bulan', accent: 'text-teal-300' }
];

const FEATURES_DATA = [
  {
    icon: Bot,
    title: 'AI Assistant',
    desc: 'Tanya apa saja, minta ringkasan, atau buat konten langsung dari WhatsApp.',
    tag: '/ai',
    glow: 'group-hover:border-emerald-500/40'
  },
  {
    icon: Users,
    title: 'Group Management',
    desc: 'Atur anggota, filter link spam, dan otomatisasi tugas admin grup.',
    tag: '/group',
    glow: 'group-hover:border-emerald-500/40'
  },
  {
    icon: Gamepad2,
    title: 'RPG & Games',
    desc: 'Mainkan mini-games, tebak kata, dan trivia seru bareng teman.',
    tag: '/game',
    glow: 'group-hover:border-emerald-500/40'
  },
  {
    icon: Download,
    title: 'Media Downloader',
    desc: 'Unduh video, audio, dan stiker dari platform populer via link.',
    tag: '/dl',
    glow: 'group-hover:border-emerald-500/40'
  },
  {
    icon: Search,
    title: 'Search Info',
    desc: 'Cari berita, cuaca, atau lirik lagu tanpa keluar dari aplikasi.',
    tag: '/search',
    glow: 'group-hover:border-emerald-500/40'
  },
  {
    icon: Zap,
    title: 'Fast Response',
    desc: 'Infrastruktur stabil dengan latensi rendah untuk respon instan.',
    tag: '/ping',
    glow: 'group-hover:border-emerald-500/40'
  }
];

const TESTIMONIALS_DATA = [
  {
    name: 'Rizky Pratama',
    role: 'Admin Komunitas Gaming',
    quote: 'Manajemen grup jadi jauh lebih rapi sejak pakai Asuma Bot. Fitur anti-spam dan mini-games bikin member grup makin aktif tiap hari.',
    rating: 5
  },
  {
    name: 'Nadia Putri',
    role: 'Content Creator',
    quote: 'Fitur /ai dan downloader-nya super cepat! Tinggal kirim perintah di WhatsApp langsung beres tanpa perlu bolak-balik buka banyak aplikasi.',
    rating: 5
  },
  {
    name: 'Fajar Nugroho',
    role: 'Mahasiswa Informatika',
    quote: 'Responnya instan dan jarang banget down. Salah satu bot WhatsApp paling stabil dan ringan yang pernah saya pakai.',
    rating: 5
  }
];

const BOT_QUICK_COMMANDS = ['/menu', '/ai', '/game', '/dl'];

const INITIAL_CHAT_SCRIPT = [
  { type: 'user', text: '/help', delay: 200 },
  { type: 'bot', text: 'Halo! Saya Asuma Bot.\nKetik /menu untuk melihat fitur.', delay: 900 },
  { type: 'user', text: '/ai buatkan caption instagram', delay: 2100 },
  {
    type: 'bot',
    text: 'Caption Instagram:\n"Living my best life, one pixel at a time."',
    delay: 2900
  }
];

function getBotReply(input) {
  const cmd = input.trim().toLowerCase();
  if (cmd === '/help') {
    return 'Halo! Saya Asuma Bot.\nKetik /menu untuk melihat fitur.';
  }
  if (cmd === '/menu') {
    return '[ASUMA BOT MENU]\n• /ai — Tanya AI Assistant\n• /group — Kelola Grup Otomatis\n• /game — RPG & Tebak Kata\n• /dl — Download Media\n• /search — Cari Info & Cuaca';
  }
  if (cmd.startsWith('/ai')) {
    return '[Asuma AI]\nSiap! Ide kontenmu sudah disiapkan. Ketik topik spesifik setelah /ai untuk hasil yang lebih personal.';
  }
  if (cmd.startsWith('/game')) {
    return '[Mini-Game Dimulai]\nTebak Kata: _B _ T   W _ A T S _ P P\nKetik jawabanmu langsung di chat.';
  }
  if (cmd.startsWith('/dl')) {
    return '[Media Downloader]\nKirimkan tautan video atau audio setelah perintah /dl untuk mengunduh tanpa watermark.';
  }
  if (cmd === '/ping') {
    return '[Pong] Latensi server: 24ms | Status: Online 24/7';
  }
  return `Perintah "${input}" diterima. Ketik /menu untuk melihat daftar command lengkap Asuma Bot.`;
}

// ============================================================================
// 2. LOGO MONOGRAM ASUMA (Minimalist Geometric Emerald Mark)
// ============================================================================

function AsumaBrandMark() {
  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <div className="relative w-8 h-8 flex items-center justify-center">
        <div className="absolute inset-0 rounded-xl bg-emerald-500/20 blur-md opacity-70 group-hover:opacity-100 transition-opacity duration-300" />
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-full h-full"
          aria-hidden="true"
        >
          <rect
            x="1.5"
            y="1.5"
            width="33"
            height="33"
            rx="10"
            fill="#0E1412"
            stroke="#10B981"
            strokeWidth="1.4"
          />
          <path
            d="M18 8.5L26 26H22.2L18 16.5L13.8 26H10L18 8.5Z"
            fill="#34D399"
          />
          <circle cx="18" cy="22.8" r="2.1" fill="#ECFDF5" />
        </svg>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="font-display font-bold text-lg tracking-tight text-[#F3F6F4]">
          Asuma
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 3. FLOATING OBSIDIAN PILL NAVBAR
// ============================================================================

function Navbar({ onTryNow }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-4 pointer-events-none">
      <nav
        aria-label="Navigasi Utama Asuma"
        className={`max-w-6xl mx-auto pointer-events-auto rounded-2xl sm:rounded-full transition-all duration-300 border ${
          scrolled
            ? 'bg-[#0C100F]/90 backdrop-blur-xl border-emerald-500/20 shadow-[0_14px_42px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.08)] py-2.5 px-4 sm:px-6'
            : 'bg-[#101513]/75 backdrop-blur-lg border-white/[0.08] shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.06)] py-3 px-4 sm:px-6'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <a href="/" className="focus:outline-none">
            <AsumaBrandMark />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full text-sm font-medium text-[#8C9B94] hover:text-[#F3F6F4] hover:bg-white/[0.05] transition-all duration-200"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Right CTA & Mobile Trigger */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onTryNow}
              className="hidden sm:inline-flex items-center justify-center h-9 px-5 rounded-full bg-emerald-400 text-[#06120D] text-sm font-semibold hover:bg-emerald-300 active:scale-[0.98] transition-all shadow-[0_0_24px_-4px_rgba(52,211,153,0.45)] cursor-pointer"
            >
              Coba Sekarang
            </button>

            <button
              type="button"
              aria-label="Buka Menu"
              aria-expanded={isMobileMenuOpen}
              className="md:hidden p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.09] text-[#F3F6F4] hover:bg-white/[0.08] transition-colors"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="md:hidden overflow-hidden"
            >
              <div className="pt-4 pb-2 mt-3 border-t border-white/[0.08] flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#8C9B94] hover:text-[#F3F6F4] hover:bg-white/[0.05] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onTryNow();
                  }}
                  className="w-full h-11 mt-2 rounded-xl bg-emerald-400 text-[#06120D] text-sm font-semibold cursor-pointer"
                >
                  Coba Sekarang
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}

// ============================================================================
// 4. ANIMATED COUNTER COMPONENT
// ============================================================================

function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1500;
    const step = 16;
    const increment = target / (duration / step);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, step);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

// ============================================================================
// 5. DARK AURORA GLASS WHATSAPP MOCKUP (Interactive Simulator)
// ============================================================================

function WhatsAppMockup({ inputRef }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const chatScrollRef = useRef(null);

  useEffect(() => {
    const timers = INITIAL_CHAT_SCRIPT.map((msg) =>
      setTimeout(() => {
        setMessages((prev) => [...prev, { type: msg.type, text: msg.text }]);
      }, msg.delay)
    );
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendCommand = (rawText) => {
    const cleaned = rawText.trim();
    if (!cleaned) return;
    setMessages((prev) => [...prev, { type: 'user', text: cleaned }]);
    setDraft('');

    setTimeout(() => {
      setMessages((prev) => [...prev, { type: 'bot', text: getBotReply(cleaned) }]);
    }, 420);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendCommand(draft);
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Ambient Aurora Aura behind Chat Card */}
      <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-[#A78BFA]/25 via-[#60A5FA]/15 to-[#67E8F9]/25 blur-2xl opacity-80" />

      <div className="relative rounded-3xl bg-[#11132A]/80 backdrop-blur-2xl border border-white/[0.12] shadow-[0_24px_70px_-16px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.14)] overflow-hidden">
        {/* Header Chat */}
        <div className="bg-[#0B0D21]/85 border-b border-white/[0.08] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-tr from-[#67E8F9]/20 via-[#60A5FA]/20 to-[#A78BFA]/25 border border-white/15 flex items-center justify-center">
              <Bot className="w-5 h-5 text-[#67E8F9]" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B0D21]" />
            </div>
            <div>
              <p className="font-jakarta font-bold text-[#F8FAFC] text-sm">Asuma Bot</p>
              <p className="text-xs text-[#67E8F9] font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Online • Multi-Device
              </p>
            </div>
          </div>

          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[#94A3B8]">
            Live Demo
          </span>
        </div>

        {/* Area Chat */}
        <div
          ref={chatScrollRef}
          className="p-5 space-y-3.5 h-[290px] overflow-y-auto bg-gradient-to-b from-[#070816]/60 to-[#0B0D21]/75"
        >
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.24 }}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.type === 'user'
                      ? 'bg-gradient-to-r from-[#60A5FA] to-[#A78BFA] text-[#070816] font-medium rounded-br-sm shadow-[0_6px_20px_-6px_rgba(167,139,250,0.6)]'
                      : 'bg-[#151836]/90 text-[#F8FAFC] border border-white/[0.09] rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Quick Command Pills */}
        <div className="px-4 py-2.5 bg-[#0B0D21]/70 border-t border-white/[0.06] flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[10px] font-mono text-[#94A3B8] shrink-0 mr-1">Coba:</span>
          {BOT_QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => sendCommand(cmd)}
              className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-[#67E8F9]/15 border border-white/[0.08] hover:border-[#67E8F9]/40 text-[11px] font-mono text-[#67E8F9] transition-colors shrink-0 cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Interactive Input Chat */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 bg-[#0B0D21]/95 border-t border-white/[0.08] flex items-center gap-2.5"
        >
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ketik perintah (mis. /menu)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#070816]/90 border border-white/[0.1] focus:border-[#67E8F9]/50 focus:outline-none text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50"
          />
          <button
            type="submit"
            aria-label="Kirim Pesan"
            className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#67E8F9] via-[#60A5FA] to-[#A78BFA] flex items-center justify-center text-[#070816] hover:brightness-110 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 6. HALAMAN UTAMA ASUMA (AURORA GLASSMORPHISM EDITION)
// ============================================================================
// 5. OBSIDIAN EMERALD WHATSAPP MOCKUP (Interactive Simulator)
// ============================================================================

function WhatsAppMockup({ inputRef }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const chatScrollRef = useRef(null);

  useEffect(() => {
    const timers = INITIAL_CHAT_SCRIPT.map((msg) =>
      setTimeout(() => {
        setMessages((prev) => [...prev, { type: msg.type, text: msg.text }]);
      }, msg.delay)
    );
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendCommand = (rawText) => {
    const cleaned = rawText.trim();
    if (!cleaned) return;
    setMessages((prev) => [...prev, { type: 'user', text: cleaned }]);
    setDraft('');

    setTimeout(() => {
      setMessages((prev) => [...prev, { type: 'bot', text: getBotReply(cleaned) }]);
    }, 420);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendCommand(draft);
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Subtle Emerald Ambient Glow behind Chat Card */}
      <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-emerald-500/12 blur-2xl opacity-80" />

      <div className="relative rounded-3xl bg-[#101513]/90 backdrop-blur-2xl border border-white/[0.1] shadow-[0_24px_70px_-16px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.1)] overflow-hidden">
        {/* Header Chat */}
        <div className="bg-[#0B0F0E] border-b border-white/[0.08] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center">
              <Bot className="w-5 h-5 text-emerald-400" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B0F0E]" />
            </div>
            <div>
              <p className="font-display font-bold text-[#F3F6F4] text-sm">Asuma Bot</p>
              <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Online • Multi-Device
              </p>
            </div>
          </div>

          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
            Live Demo
          </span>
        </div>

        {/* Area Chat */}
        <div
          ref={chatScrollRef}
          className="p-5 space-y-3.5 h-[290px] overflow-y-auto bg-[#080B0A]"
        >
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.24 }}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.type === 'user'
                      ? 'bg-emerald-400 text-[#06120D] font-medium rounded-br-sm shadow-[0_6px_20px_-6px_rgba(52,211,153,0.45)]'
                      : 'bg-[#141B18] text-[#F3F6F4] border border-white/[0.08] rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Quick Command Pills */}
        <div className="px-4 py-2.5 bg-[#0C100F] border-t border-white/[0.06] flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[10px] font-mono text-[#8C9B94] shrink-0 mr-1">Coba:</span>
          {BOT_QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => sendCommand(cmd)}
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-emerald-500/15 border border-white/[0.08] hover:border-emerald-400/40 text-[11px] font-mono text-emerald-300 transition-colors shrink-0 cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Interactive Input Chat */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 bg-[#0B0F0E] border-t border-white/[0.08] flex items-center gap-2.5"
        >
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ketik perintah (mis. /menu)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#080B0A] border border-white/[0.1] focus:border-emerald-400/50 focus:outline-none text-xs sm:text-sm text-[#F3F6F4] placeholder:text-[#8C9B94]/50"
          />
          <button
            type="submit"
            aria-label="Kirim Pesan"
            className="w-10 h-10 rounded-xl bg-emerald-400 flex items-center justify-center text-[#06120D] hover:bg-emerald-300 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 6. HALAMAN UTAMA ASUMA (OBSIDIAN EMERALD SYSTEM)
// ============================================================================

export default function App() {
  const chatInputRef = useRef(null);

  const focusDemoChat = () => {
    if (chatInputRef.current) {
      chatInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => chatInputRef.current?.focus(), 350);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B0A] text-[#F3F6F4] selection:bg-emerald-400/25 selection:text-[#F3F6F4] overflow-x-hidden relative">
      {/* Typography (Space Grotesk + DM Sans + JetBrains Mono) & Smooth Scroll */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap');
        html {
          scroll-behavior: smooth;
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          background-color: #080B0A;
        }
        .font-display {
          font-family: 'Space Grotesk', sans-serif;
        }
        .font-mono {
          font-family: 'JetBrains Mono', monospace;
        }
      `}</style>

      {/* Monochromatic Emerald & Forest Ambient Lighting + Subtle Grid */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #34d399 1px, transparent 1px), linear-gradient(to bottom, #34d399 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />
        <div className="absolute -top-44 left-1/2 -translate-x-1/2 w-[880px] h-[460px] rounded-full bg-emerald-500/12 blur-[140px]" />
        <div className="absolute bottom-[12%] -right-40 w-[420px] h-[420px] rounded-full bg-teal-500/10 blur-[130px]" />
      </div>

      {/* Floating Pill Navbar */}
      <Navbar onTryNow={focusDemoChat} />

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        {/* ================================================================
            HERO SECTION
        ================================================================ */}
        <section className="pt-32 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left"
            >
              {/* Headline */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.1] mb-6 text-[#F3F6F4]">
                Otomatisasi WhatsApp <br className="hidden sm:block" />
                <span className="text-emerald-400">Lebih Cerdas.</span>
              </h1>

              {/* Subheadline */}
              <p className="text-base sm:text-lg text-[#8C9B94] mb-8 max-w-xl leading-relaxed">
                Satu bot untuk semua kebutuhan. AI Assistant, manajemen grup, downloader, dan
                mini-games. Cepat, stabil, dan mudah digunakan.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-col sm:flex-row gap-3.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={focusDemoChat}
                  className="h-12 px-7 rounded-xl bg-emerald-400 text-[#06120D] font-semibold hover:bg-emerald-300 active:scale-[0.98] transition-all flex items-center justify-center shadow-[0_0_28px_-6px_rgba(52,211,153,0.5)] cursor-pointer"
                >
                  Mulai Sekarang
                </button>

                <a
                  href="/docs"
                  className="h-12 px-7 rounded-xl bg-[#101513] hover:bg-[#151D1A] border border-white/[0.12] hover:border-emerald-500/35 text-[#F3F6F4] font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <span>Lihat Dokumentasi</span>
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                </a>
              </div>
            </motion.div>

            {/* Interactive Obsidian Glass WhatsApp Simulator */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: 'easeOut' }}
              className="lg:col-span-5"
            >
              <WhatsAppMockup inputRef={chatInputRef} />
            </motion.div>
          </div>
        </section>

        {/* ================================================================
            STATS SECTION (Obsidian Bento Strip)
        ================================================================ */}
        <section className="py-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-[#101513]/85 backdrop-blur-xl border border-white/[0.08] shadow-[0_18px_50px_-15px_rgba(0,0,0,0.75)] p-6 sm:p-8"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
              {STATS_DATA.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={i}
                    className="flex flex-col items-center md:items-start text-center md:text-left p-3.5 rounded-2xl bg-[#080B0A]/70 border border-white/[0.05]"
                  >
                    <div className={`p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-3 ${stat.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-display text-3xl sm:text-4xl font-bold text-[#F3F6F4] tracking-tight">
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                    </h4>
                    <p className="text-xs sm:text-sm font-medium text-[#8C9B94] mt-1">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* ================================================================
            FITUR UTAMA SECTION (Tactile Obsidian Cards)
        ================================================================ */}
        <section id="fitur" className="py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="mb-12 sm:mb-14 text-center md:text-left"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.2em] text-emerald-400 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Kapabilitas Utama</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3 text-[#F3F6F4] tracking-tight">
              Fitur Utama
            </h2>
            <p className="text-sm sm:text-base text-[#8C9B94] max-w-2xl leading-relaxed">
              Didesain untuk memudahkan pekerjaanmu. Tanpa ribet, langsung bisa dipakai di grup atau
              chat pribadi.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES_DATA.map((fitur, i) => {
              const Icon = fitur.icon;
              return (
                <motion.div
                  key={fitur.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  whileHover={{ y: -4 }}
                  className={`group relative p-6 sm:p-7 rounded-2xl bg-[#101513]/85 hover:bg-[#131A17] backdrop-blur-xl border border-white/[0.08] ${fitur.glow} shadow-[0_14px_40px_-16px_rgba(0,0,0,0.75)] transition-all duration-300`}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#080B0A] border border-white/[0.07] text-emerald-300">
                      {fitur.tag}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold mb-2 text-[#F3F6F4]">
                    {fitur.title}
                  </h3>
                  <p className="text-sm text-[#8C9B94] leading-relaxed">{fitur.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            TESTIMONIALS SECTION (Review Cards)
        ================================================================ */}
        <section className="py-12 sm:py-16">
          <div className="mb-10 text-center">
            <span className="inline-block text-xs font-mono uppercase tracking-[0.2em] text-emerald-400 mb-2">
              Komunitas Pengguna
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F6F4] tracking-tight">
              Dipercaya Ribuan Pengguna Aktif
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS_DATA.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="rounded-2xl bg-[#101513]/80 backdrop-blur-xl border border-white/[0.08] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-emerald-400">
                      {Array.from({ length: item.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <Quote className="w-4 h-4 text-emerald-500/50" />
                  </div>
                  <p className="text-sm text-[#8C9B94] leading-relaxed mb-6">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center font-display font-bold text-xs text-emerald-300">
                    {item.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#F3F6F4]">{item.name}</p>
                    <p className="text-xs text-[#8C9B94]">{item.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ================================================================
            DEVELOPER SECTION ("Dibuat oleh Ditss")
        ================================================================ */}
        <section id="developer" className="py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-[#101513]/85 backdrop-blur-xl border border-white/[0.09] p-7 sm:p-10 max-w-4xl mx-auto shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
          >
            <div className="flex flex-col md:flex-row gap-8 sm:gap-10 items-center md:items-start">
              {/* Monogram Avatar D */}
              <div className="relative shrink-0">
                <div className="absolute -inset-2 rounded-3xl bg-emerald-500/20 blur-lg opacity-80" />
                <div className="relative w-24 h-24 rounded-2xl bg-[#0B0F0E] border border-emerald-400/30 flex items-center justify-center font-display text-3xl font-bold text-emerald-400">
                  D
                </div>
              </div>

              <div className="text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-300 mb-3">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Creator Spotlight</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mb-3 text-[#F3F6F4]">
                  Dibuat oleh Ditss
                </h2>
                <p className="text-sm sm:text-base text-[#8C9B94] mb-6 leading-relaxed">
                  Asuma dikembangkan secara mandiri oleh{' '}
                  <strong className="text-[#F3F6F4] font-semibold">Aditia (Ditss)</strong>. Fokus
                  pada pengembangan bot WhatsApp, API backend, dan aplikasi web modern. Tujuannya
                  sederhana: membuat otomatisasi yang bermanfaat dan mudah digunakan.
                </p>
                <div className="flex flex-wrap justify-center md:justify-start gap-2.5">
                  {['WhatsApp Bot Dev', 'Backend & Node.js', 'Web Apps'].map((skill, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#F3F6F4] px-3.5 py-1.5 rounded-xl bg-[#080B0A] border border-white/[0.08]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ================================================================
            CTA SECTION ("Siap mencoba Asuma?")
        ================================================================ */}
        <section className="py-12 sm:py-20 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55 }}
            className="rounded-3xl p-8 sm:p-12 md:p-16 text-center bg-[#101513] border border-emerald-500/20 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.9)] relative overflow-hidden"
          >
            {/* Subtle Emerald Ambient Lighting */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-72 rounded-full bg-emerald-500/15 blur-[110px]" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4 text-[#F3F6F4] tracking-tight">
                Siap mencoba Asuma?
              </h2>
              <p className="text-sm sm:text-base text-[#8C9B94] mb-8 max-w-xl mx-auto leading-relaxed">
                Bergabung dengan 1.000+ pengguna lainnya. Nikmati pengalaman WhatsApp yang lebih
                praktis tanpa perlu install aplikasi tambahan.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3.5">
                <button
                  type="button"
                  onClick={focusDemoChat}
                  className="h-12 px-8 rounded-xl bg-emerald-400 text-[#06120D] font-bold hover:bg-emerald-300 active:scale-[0.98] transition-all shadow-[0_0_28px_-6px_rgba(52,211,153,0.5)] cursor-pointer"
                >
                  Mulai Gratis Sekarang
                </button>
                <a
                  href="/docs"
                  className="h-12 px-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.12] hover:border-emerald-500/35 text-[#F3F6F4] font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <span>Baca Dokumentasi</span>
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                </a>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* ================================================================
          FOOTER
      ================================================================ */}
      <footer className="relative z-10 bg-[#060908] border-t border-white/[0.08] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <AsumaBrandMark />

            <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-[#8C9B94]">
              <a href="/" className="hover:text-[#F3F6F4] transition-colors">
                Home
              </a>
              <a href="/about" className="hover:text-[#F3F6F4] transition-colors">
                About
              </a>
              <a href="/docs" className="hover:text-[#F3F6F4] transition-colors">
                Docs
              </a>
              <a href="#developer" className="hover:text-[#F3F6F4] transition-colors">
                GitHub
              </a>
            </div>

            <p className="text-xs sm:text-sm text-[#8C9B94] text-center md:text-right">
              © 2026 Asuma. Dibuat dengan{' '}
              <Heart className="w-4 h-4 inline text-emerald-400 fill-emerald-400/30" /> oleh Ditss.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
