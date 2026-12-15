'use client';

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
  Clock,
  TrendingUp,
  UserCheck,
  Menu,
  X,
  Send,
  Terminal,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  text: string;
  time: string;
}

interface FeatureItem {
  icon: React.ReactNode;
  tag: string;
  title: string;
  desc: string;
}

interface StatItem {
  icon: React.ReactNode;
  value: number;
  suffix: string;
  label: string;
}

interface TestimonialItem {
  name: string;
  role: string;
  quote: string;
}

const FEATURES: FeatureItem[] = [
  {
    icon: <Bot className="w-5 h-5" />,
    tag: '/ai',
    title: 'AI Assistant',
    desc: 'Tanya apa saja, minta ringkasan teks, atau buat draf konten langsung dari ruang obrolan WhatsApp.',
  },
  {
    icon: <Users className="w-5 h-5" />,
    tag: '/group',
    title: 'Group Management',
    desc: 'Atur anggota otomatis, filter tautan spam, dan jalankan moderasi admin grup tanpa repot.',
  },
  {
    icon: <Gamepad2 className="w-5 h-5" />,
    tag: '/game',
    title: 'RPG & Games',
    desc: 'Mainkan mini-games, tebak kata, dan sistem level RPG interaktif bersama anggota grup.',
  },
  {
    icon: <Download className="w-5 h-5" />,
    tag: '/dl',
    title: 'Media Downloader',
    desc: 'Unduh video, audio, dan buat stiker instan dari berbagai tautan media sosial populer.',
  },
  {
    icon: <Search className="w-5 h-5" />,
    tag: '/search',
    title: 'Search Info',
    desc: 'Cari berita terkini, prakiraan cuaca, hingga lirik lagu tanpa perlu keluar dari WhatsApp.',
  },
  {
    icon: <Zap className="w-5 h-5" />,
    tag: '/ping',
    title: 'Fast Response',
    desc: 'Infrastruktur backend ringan dengan latensi rendah untuk eksekusi perintah secara instan.',
  },
];

const STATS: StatItem[] = [
  { icon: <Code2 className="w-5 h-5" />, value: 100, suffix: '+', label: 'Commands' },
  { icon: <Clock className="w-5 h-5" />, value: 24, suffix: '/7', label: 'Uptime' },
  { icon: <UserCheck className="w-5 h-5" />, value: 1000, suffix: '+', label: 'Pengguna' },
  { icon: <TrendingUp className="w-5 h-5" />, value: 30, suffix: '+', label: 'Update / Bulan' },
];

const TESTIMONIALS: TestimonialItem[] = [
  {
    name: 'Raka Pratama',
    role: 'Admin Komunitas',
    quote: 'Fitur anti-link dan welcome otomatisnya sangat membantu menjaga grup tetap rapi setiap hari.',
  },
  {
    name: 'Nadia Putri',
    role: 'Mahasiswa',
    quote: 'Praktis banget buat merangkum materi kuliah dan bikin stiker cepat langsung dari chat.',
  },
  {
    name: 'Dimas Saputra',
    role: 'Content Creator',
    quote: 'Respon perintahnya cepat dan jarang down. Downloader-nya sangat kepake buat cari referensi.',
  },
];

const COMMAND_RESPONSES: Record<string, string> = {
  '/help':
    '[ASUMA COMMANDS]\n• /menu — Daftar lengkap fitur\n• /ai <prompt> — Tanya AI Assistant\n• /dl <url> — Unduh video & audio\n• /game — Mulai sesi mini-game',
  '/menu':
    '[ASUMA BOT MENU]\n01. AI & Produktivitas (/ai, /ringkas)\n02. Manajemen Grup (/antilink, /kick)\n03. Media & Stiker (/dl, /sticker)\n04. Hiburan & RPG (/game, /profile)',
  '/ai':
    '[Asuma AI]\n"Fokus pada hal yang bisa kamu kendalikan, bangun sistem yang bekerja untukmu."',
  '/dl':
    '[MEDIA DOWNLOADER]\nTautan terdeteksi. Mengonversi media ke format MP4 HD (720p) — Siap dikirim.',
  '/game':
    '[TEBAK KATA — LEVEL 1]\nPetunjuk: Bahasa pemrograman yang berjalan di atas JavaScript dengan tipe statis.\nKetik jawabanmu!',
};

function Navbar({ onTryClick }: { onTryClick: () => void }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto h-14 px-4 sm:px-6 rounded-2xl bg-[#101513]/85 backdrop-blur-xl border border-emerald-500/15 shadow-[0_8px_32px_rgba(0,0,0,0.45)] flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-[#080B0A] transition-colors">
              <Bot className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg text-zinc-100 tracking-tight">
              Asuma
            </span>
          </a>

          <div className="hidden md:flex items-center gap-8">
            <a
              href="#"
              className="text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              Home
            </a>
            <a
              href="#fitur"
              className="text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              Fitur
            </a>
            <a
              href="#developer"
              className="text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              About
            </a>
            <a
              href="/docs"
              className="inline-flex items-center gap-1 text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              Documentation
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="hidden md:flex items-center">
            <button
              onClick={onTryClick}
              className="h-9 px-4 rounded-xl bg-emerald-500 text-[#080B0A] text-sm font-semibold hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              Coba Sekarang
            </button>
          </div>

          <button
            type="button"
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:bg-white/5"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed top-20 left-4 right-4 z-40 rounded-2xl bg-[#101513]/95 backdrop-blur-xl border border-emerald-500/20 p-5 space-y-3 md:hidden shadow-2xl"
          >
            <a
              href="#"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-zinc-300 hover:text-emerald-400"
            >
              Home
            </a>
            <a
              href="#fitur"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-zinc-300 hover:text-emerald-400"
            >
              Fitur
            </a>
            <a
              href="#developer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-zinc-300 hover:text-emerald-400"
            >
              About
            </a>
            <a
              href="/docs"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between py-2 text-sm font-medium text-zinc-300 hover:text-emerald-400"
            >
              Documentation
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onTryClick();
              }}
              className="w-full h-10 mt-2 rounded-xl bg-emerald-500 text-[#080B0A] text-sm font-semibold hover:bg-emerald-400 transition-colors"
            >
              Coba Sekarang
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1400;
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

function WhatsAppMockup({
  inputRef,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const initialSequence: { type: 'user' | 'bot'; text: string; delay: number }[] = [
      { type: 'user', text: '/help', delay: 300 },
      {
        type: 'bot',
        text: 'Halo! Saya Asuma Bot.\nKetik /menu untuk melihat daftar perintah.',
        delay: 950,
      },
      { type: 'user', text: '/ai buatkan caption singkat', delay: 1800 },
      {
        type: 'bot',
        text: '[Asuma AI]\n"Bangun sistem yang rapi hari ini, nikmati hasilnya esok hari."',
        delay: 2500,
      },
    ];

    const timers = initialSequence.map((item, idx) =>
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `init-${idx}`,
            type: item.type,
            text: item.text,
            time: '21:30',
          },
        ]);
      }, item.delay)
    );

    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendCommand = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      type: 'user',
      text: trimmed,
      time: timeLabel,
    };

    const cmdKey = trimmed.split(' ')[0].toLowerCase();
    const replyText =
      COMMAND_RESPONSES[cmdKey] ||
      `[ASUMA SYSTEM]\nPerintah "${trimmed}" diterima. Ketik /menu untuk melihat perintah yang tersedia.`;

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          type: 'bot',
          text: replyText,
          time: timeLabel,
        },
      ]);
    }, 350);
  };

  return (
    <div className="w-full max-w-md mx-auto rounded-2xl bg-[#101513] border border-emerald-500/20 shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden">
      <div className="bg-[#141B18] border-b border-white/10 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display font-bold text-zinc-100 text-sm">Asuma Bot</p>
            <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online • Ready
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-white/5 text-zinc-400 border border-white/10">
          WA-MD
        </span>
      </div>

      <div
        ref={chatScrollRef}
        className="p-4 space-y-3 h-[290px] overflow-y-auto bg-[#0B0F0E]"
      >
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                msg.type === 'user'
                  ? 'bg-emerald-500 text-[#080B0A] font-medium rounded-br-sm'
                  : 'bg-[#151C19] text-zinc-200 border border-white/10 rounded-bl-sm'
              }`}
            >
              <p>{msg.text}</p>
              <span
                className={`block text-[10px] mt-1 text-right font-mono ${
                  msg.type === 'user' ? 'text-[#080B0A]/70' : 'text-zinc-500'
                }`}
              >
                {msg.time}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="px-4 py-2.5 bg-[#121815] border-t border-white/5 flex items-center gap-2 overflow-x-auto">
        {['/menu', '/ai', '/dl', '/game'].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => sendCommand(cmd)}
            className="font-mono text-xs px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors shrink-0 cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendCommand(draft);
        }}
        className="p-3 bg-[#141B18] border-t border-white/10 flex items-center gap-2.5"
      >
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ketik perintah (mis. /menu)..."
          className="flex-1 h-10 px-3.5 rounded-xl bg-[#0B0F0E] border border-white/10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
        />
        <button
          type="submit"
          aria-label="Kirim Pesan"
          className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-[#080B0A] hover:bg-emerald-400 transition-colors shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

export default function Home() {
  const simulatorInputRef = useRef<HTMLInputElement | null>(null);

  const handleFocusSimulator = () => {
    simulatorInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      simulatorInputRef.current?.focus();
    }, 450);
  };

  return (
    <div className="min-h-screen bg-[#080B0A] text-zinc-100 font-body selection:bg-emerald-500/30 selection:text-emerald-200 overflow-x-hidden">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap');

        .font-display {
          font-family: 'Space Grotesk', sans-serif;
        }
        .font-body {
          font-family: 'DM Sans', sans-serif;
        }
        .font-mono {
          font-family: 'JetBrains Mono', monospace;
        }
      `}</style>

      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full bg-emerald-500/10 blur-[130px]" />
      </div>

      <Navbar onTryClick={handleFocusSimulator} />

      <main className="relative max-w-5xl mx-auto px-5 sm:px-6">
        <section className="pt-32 pb-20 md:pt-40 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] mb-6 text-zinc-50">
                Otomatisasi WhatsApp{' '}
                <span className="text-emerald-400">Lebih Cerdas.</span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-400 mb-8 max-w-xl leading-relaxed">
                Satu bot untuk semua kebutuhan. AI Assistant, manajemen grup, media downloader,
                dan mini-games dalam satu infrastruktur yang cepat dan stabil.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleFocusSimulator}
                  className="h-12 px-7 rounded-xl bg-emerald-500 text-[#080B0A] font-semibold hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  Mulai Sekarang
                </button>
                <a
                  href="/docs"
                  className="h-12 px-7 rounded-xl bg-[#101513] border border-white/10 text-zinc-200 font-semibold hover:border-emerald-500/40 hover:text-emerald-300 transition-colors inline-flex items-center justify-center gap-2"
                >
                  Lihat Dokumentasi
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <WhatsAppMockup inputRef={simulatorInputRef} />
            </div>
          </div>
        </section>

        <section className="py-10 rounded-2xl bg-[#101513] border border-white/10">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {STATS.map((stat, i) => (
              <div
                key={i}
                className="flex flex-col items-center md:items-start text-center md:text-left px-6 py-4"
              >
                <div className="text-emerald-400 mb-2">{stat.icon}</div>
                <h2 className="font-display text-3xl font-bold text-zinc-50">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </h2>
                <p className="text-sm font-medium text-zinc-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="fitur" className="py-24">
          <div className="mb-12">
            <h2 className="font-display text-3xl font-bold mb-3 text-zinc-50 tracking-tight">
              Fitur Utama
            </h2>
            <p className="text-zinc-400 max-w-2xl">
              Dirancang untuk mempercepat aktivitas harianmu. Langsung siap digunakan di ruang
              obrolan pribadi maupun grup komunitas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((fitur, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-[#101513] border border-white/10 hover:border-emerald-500/40 transition-colors group"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-[#080B0A] transition-colors">
                    {fitur.icon}
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-white/5 text-zinc-400">
                    {fitur.tag}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold mb-2 text-zinc-100">
                  {fitur.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{fitur.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-16 border-t border-white/10">
          <div className="mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-50 tracking-tight">
              Dipercaya Pengguna
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-[#101513] border border-white/10 flex flex-col justify-between"
              >
                <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div>
                  <p className="font-display font-bold text-sm text-zinc-100">{item.name}</p>
                  <p className="text-xs text-emerald-400 font-mono mt-0.5">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="developer" className="py-20 border-t border-white/10">
          <div className="p-8 sm:p-10 rounded-2xl bg-[#101513] border border-white/10 flex flex-col md:flex-row gap-8 items-center md:items-start">
            <div className="w-20 h-20 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center font-display text-3xl font-bold text-emerald-400 shrink-0">
              D
            </div>
            <div className="text-center md:text-left">
              <h2 className="font-display text-2xl font-bold mb-3 text-zinc-50">
                Dibuat oleh Ditss
              </h2>
              <p className="text-zinc-400 mb-6 leading-relaxed">
                Asuma dikembangkan secara mandiri oleh{' '}
                <strong className="text-zinc-100">Aditia (Ditss)</strong>. Berfokus pada
                pengembangan sistem otomatisasi WhatsApp, REST API, dan aplikasi web modern
                yang ringan serta mudah digunakan.
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-2.5">
                {[
                  { icon: <Terminal className="w-3.5 h-3.5" />, label: 'WhatsApp Bot Dev' },
                  { icon: <ShieldCheck className="w-3.5 h-3.5" />, label: 'Backend & API' },
                  { icon: <Sparkles className="w-3.5 h-3.5" />, label: 'Modern Web Apps' },
                ].map((skill, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-2 text-xs font-mono text-zinc-300 px-3 py-1.5 rounded-lg bg-[#080B0A] border border-white/10"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {skill.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 mb-12">
          <div className="rounded-2xl p-8 sm:p-14 text-center bg-[#101513] border border-emerald-500/25 relative overflow-hidden">
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4 text-zinc-50">
              Siap mencoba Asuma?
            </h2>
            <p className="text-zinc-400 mb-8 max-w-xl mx-auto">
              Bergabung bersama 1.000+ pengguna lainnya dan nikmati kemudahan otomatisasi
              langsung dari aplikasi WhatsApp tanpa perlu instalasi tambahan.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={handleFocusSimulator}
                className="h-12 px-8 rounded-xl bg-emerald-500 text-[#080B0A] font-semibold hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                Mulai Gratis Sekarang
              </button>
              <a
                href="/docs"
                className="h-12 px-8 rounded-xl bg-[#080B0A] border border-white/15 text-zinc-200 font-semibold hover:border-emerald-500/40 hover:text-emerald-300 transition-colors inline-flex items-center justify-center gap-2"
              >
                Baca Dokumentasi
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-10 bg-[#080B0A]">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Bot className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-base text-zinc-100">Asuma</span>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-zinc-400">
            <a href="#" className="hover:text-emerald-400 transition-colors">
              Home
            </a>
            <a href="#fitur" className="hover:text-emerald-400 transition-colors">
              Fitur
            </a>
            <a href="#developer" className="hover:text-emerald-400 transition-colors">
              About
            </a>
            <a
              href="/docs"
              className="inline-flex items-center gap-1 hover:text-emerald-400 transition-colors"
            >
              Docs
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <p className="text-xs font-mono text-zinc-500">
            © {new Date().getFullYear()} Asuma — Dikembangkan oleh Ditss.
          </p>
        </div>
      </footer>
    </div>
  );
}
