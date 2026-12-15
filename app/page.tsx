
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bot, Menu, X, ArrowUpRight, ArrowRight,
  Zap, ShieldCheck, Sparkles, Users,
  Gamepad2, Download, Code2, Globe,
  MessageCircle, Github, ChevronRight,
  Terminal, Cpu, Layers, Heart,
  Activity, Smartphone, Check
} from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: 'AI Assistant',
    description: 'Asisten AI untuk membantu menjawab pertanyaan, membuat konten, dan menyelesaikan berbagai kebutuhan.',
    tag: 'INTELLIGENCE',
    size: 'lg',
  },
  {
    icon: Users,
    title: 'Group Management',
    description: 'Kelola grup WhatsApp dengan berbagai tools administrasi dan moderasi.',
    tag: 'MANAGEMENT',
    size: 'sm',
  },
  {
    icon: Download,
    title: 'Media Downloader',
    description: 'Akses berbagai tools downloader langsung melalui percakapan.',
    tag: 'UTILITIES',
    size: 'sm',
  },
  {
    icon: Gamepad2,
    title: 'Games & Entertainment',
    description: 'Beragam permainan interaktif untuk menemani waktu bersama teman.',
    tag: 'ENTERTAINMENT',
    size: 'sm',
  },
  {
    icon: Zap,
    title: 'Fast Response',
    description: 'Arsitektur yang dirancang untuk memberikan pengalaman penggunaan yang responsif.',
    tag: 'PERFORMANCE',
    size: 'sm',
  },
  {
    icon: ShieldCheck,
    title: 'Smart Protection',
    description: 'Berbagai fitur perlindungan dan pengelolaan aktivitas grup.',
    tag: 'SECURITY',
    size: 'sm',
  },
];

function Navbar() {
  const [open, setOpen] = useState(false);

  const links = [
    { name: 'Home', href: '/' },
    { name: 'Features', href: '#features' },
    { name: 'About', href: '/about' },
    { name: 'Documentation', href: '/docs' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-4">
      <nav className="mx-auto max-w-7xl rounded-full border border-white/10 bg-[#111329]/75 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.25)]">
        <div className="flex h-[68px] items-center justify-between px-4 md:px-6">

          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-300/30 bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/20">
              <Bot size={22} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-white tracking-tight text-lg">
                Asuma<span className="text-violet-400">.</span>
              </p>
              <p className="text-[10px] text-slate-400 -mt-1">
                WhatsApp Automation
              </p>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm text-slate-300 hover:text-white transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:block">
            <Link
              href="/docs"
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition-all"
            >
              Get Started <ArrowUpRight size={16} />
            </Link>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
            aria-label="Toggle navigation"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-white/10 p-4 space-y-2">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/10"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/docs"
              onClick={() => setOpen(false)}
              className="block rounded-xl bg-violet-600 px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Get Started
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

function ChatPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[470px]">

      <div className="absolute -inset-10 rounded-full bg-violet-600/20 blur-[90px]" />

      <div className="relative overflow-hidden rounded-[30px] border border-white/15 bg-[#171936]/85 p-3 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl">

        <div className="flex items-center justify-between border-b border-white/10 px-3 pb-4 pt-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400">
              <Bot size={23} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-white">Asuma Bot</p>
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Connected
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] text-slate-400">
            MULTI DEVICE
          </span>
        </div>

        <div className="space-y-5 bg-[#111329]/60 p-4 py-8 min-h-[290px]">

          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-violet-400/20 bg-violet-600/25 px-4 py-3">
              <p className="text-xs text-violet-200 mb-1">You</p>
              <p className="text-sm text-white">.menu</p>
              <p className="mt-1 text-right text-[10px] text-slate-400">09:41</p>
            </div>
          </div>

          <div className="flex justify-start gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400">
              <Bot size={17} className="text-white" />
            </div>
            <div className="max-w-[90%] rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-xs text-cyan-300 mb-2">Asuma Bot</p>
              <p className="text-sm font-semibold text-white">
                Halo! Selamat datang di Asuma.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Satu bot, berbagai kemungkinan. Pilih fitur yang ingin kamu gunakan!
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {['AI Assistant', 'Downloader', 'Group Tools', 'Mini Games'].map(item => (
                  <div key={item} className="rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-center text-[10px] text-slate-300">
                    {item}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-right text-[10px] text-slate-500">09:41</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-white/10 p-3">
          <div className="flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-500">
            Message Asuma...
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500">
            <ArrowRight size={18} className="text-white" />
          </div>
        </div>
      </div>

      <div className="absolute -bottom-7 -left-5 hidden md:flex items-center gap-3 rounded-2xl border border-white/10 bg-[#202344]/90 p-4 shadow-xl backdrop-blur-xl">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
          <Activity size={20} />
        </div>
        <div>
          <p className="text-xs font-semibold text-white">Multi Device</p>
          <p className="text-[10px] text-slate-400">WhatsApp Integration</p>
        </div>
      </div>

    </div>
  );
}

function GlassCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-[26px] border border-white/[0.10] bg-gradient-to-br from-white/[0.09] to-white/[0.025] shadow-[0_20px_60px_rgba(0,0,0,0.15)] backdrop-blur-xl ${className}`}>
      {children}
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b1b] text-white selection:bg-violet-500/40">

      {/* AMBIENT BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-violet-700/20 blur-[150px]" />
        <div className="absolute -right-40 top-[500px] h-[500px] w-[500px] rounded-full bg-cyan-500/15 blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[500px] rounded-full bg-fuchsia-600/10 blur-[150px]" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:28px_28px] opacity-40" />
      </div>

      <Navbar />

      <div className="relative z-10">

        {/* HERO */}
        <section className="mx-auto max-w-7xl px-5 pb-24 pt-36 md:px-8 md:pb-36 md:pt-52">
          <div className="grid items-center gap-16 lg:grid-cols-2">

            <div className="text-center lg:text-left">

              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2">
                <Sparkles size={14} className="text-violet-300" />
                <span className="text-xs font-medium tracking-wide text-violet-200">
                  ASUMA MULTI DEVICE
                </span>
                <ChevronRight size={13} className="text-violet-300" />
              </div>

              <h1 className="text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-[72px]">
                One Bot.
                <br />
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                  Endless
                </span>
                <br />
                Possibilities.
              </h1>

              <p className="mx-auto mt-7 max-w-lg text-base leading-8 text-slate-400 md:text-lg lg:mx-0">
                Kenalkan Asuma, platform WhatsApp automation dengan berbagai fitur untuk membantu aktivitas digitalmu menjadi lebih praktis.
              </p>

              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Link
                  href="/docs"
                  className="group flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-4 text-sm font-bold shadow-[0_8px_35px_rgba(124,58,237,0.3)] transition-all hover:-translate-y-1 hover:shadow-[0_12px_45px_rgba(124,58,237,0.45)]"
                >
                  Explore Asuma
                  <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </Link>

                <Link
                  href="/about"
                  className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-7 py-4 text-sm font-semibold text-white backdrop-blur-xl transition-all hover:bg-white/10"
                >
                  Discover More
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-500 lg:justify-start">
                <span className="flex items-center gap-2">
                  <Check size={14} className="text-cyan-400" />
                  Multi Device
                </span>
                <span className="flex items-center gap-2">
                  <Check size={14} className="text-cyan-400" />
                  Easy to Use
                </span>
                <span className="flex items-center gap-2">
                  <Check size={14} className="text-cyan-400" />
                  Developer Friendly
                </span>
              </div>
            </div>

            <div className="px-2">
              <ChatPreview />
            </div>

          </div>
        </section>

        {/* DIVIDER */}
        <div className="mx-auto max-w-7xl px-5">
          <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        {/* INTRO */}
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <div className="grid gap-8 md:grid-cols-3">

            <div className="md:col-span-1">
              <span className="text-xs font-bold tracking-[0.25em] text-cyan-300">
                ABOUT ASUMA
              </span>
              <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
                More than just a
                <span className="text-violet-400"> WhatsApp Bot.</span>
              </h2>
            </div>

            <div className="md:col-span-2 md:pl-10">
              <p className="text-base leading-8 text-slate-400">
                Asuma dikembangkan sebagai platform otomatisasi WhatsApp yang menggabungkan berbagai tools, utilitas, dan pengalaman interaktif dalam satu ekosistem.
              </p>

              <p className="mt-5 text-base leading-8 text-slate-400">
                Dirancang dengan fokus pada kemudahan penggunaan, fleksibilitas, dan pengembangan berkelanjutan.
              </p>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-20 md:px-8">

          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold tracking-[0.25em] text-cyan-300">
                WHAT WE OFFER
              </span>
              <h2 className="mt-4 text-3xl font-bold md:text-5xl">
                Powerful Features<span className="text-violet-400">.</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 md:text-base">
                Berbagai kemampuan yang dirancang untuk membuat pengalaman WhatsApp lebih fleksibel.
              </p>
            </div>

            <Link href="/docs" className="flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-cyan-300 transition-colors">
              Explore documentation <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => {
              const Icon = feature.icon;

              return (
                <GlassCard
                  key={feature.title}
                  className={`group relative overflow-hidden p-7 transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-white/[0.08] ${feature.size === 'lg' ? 'sm:col-span-2 lg:col-span-1' : ''}`}
                >
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-500/10 blur-[60px] transition-all group-hover:bg-violet-500/20" />

                  <div className="relative">
                    <div className="mb-8 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-500/10 text-violet-300 transition-all group-hover:bg-violet-500/20">
                        <Icon size={23} />
                      </div>
                      <span className="text-[9px] font-bold tracking-[0.2em] text-slate-500">
                        {feature.tag}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-white">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-400">
                      {feature.description}
                    </p>

                    <div className="mt-7 flex items-center gap-2 text-xs font-semibold text-violet-300 opacity-70 transition-all group-hover:gap-3 group-hover:opacity-100">
                      Discover feature <ArrowRight size={14} />
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* ECOSYSTEM */}
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <GlassCard className="relative overflow-hidden p-8 md:p-14">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-violet-500/20 blur-[100px]" />
            <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

            <div className="relative grid items-center gap-12 md:grid-cols-2">
              <div>
                <span className="text-xs font-bold tracking-[0.25em] text-cyan-300">
                  BUILT FOR DEVELOPERS
                </span>

                <h2 className="mt-5 text-3xl font-bold leading-tight md:text-5xl">
                  Build. Test.
                  <br />
                  <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
                    Create More.
                  </span>
                </h2>

                <p className="mt-6 max-w-lg text-sm leading-8 text-slate-400 md:text-base">
                  Sebuah ekosistem yang terus dikembangkan untuk menghadirkan pengalaman otomatisasi yang lebih baik.
                </p>

                <Link
                  href="/docs"
                  className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm font-semibold transition-all hover:bg-white/15"
                >
                  <Code2 size={17} />
                  Read Documentation
                  <ArrowUpRight size={16} />
                </Link>
              </div>

              <div className="space-y-4">
                {[
                  { icon: Terminal, title: 'Developer Tools', desc: 'Tools untuk membantu pengembangan.' },
                  { icon: Globe, title: 'Web Ecosystem', desc: 'Terhubung dengan layanan Asuma.' },
                  { icon: Cpu, title: 'Continuous Development', desc: 'Pengembangan dan pembaruan berkelanjutan.' },
                  { icon: Layers, title: 'Multi Feature', desc: 'Berbagai fitur dalam satu platform.' },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#101329]/60 p-4 transition-colors hover:bg-white/[0.07]">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                        <Icon size={21} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </GlassCard>
        </section>

        {/* DEVELOPER */}
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
          <div className="grid items-center gap-10 md:grid-cols-2">

            <div>
              <span className="text-xs font-bold tracking-[0.25em] text-cyan-300">
                THE DEVELOPER
              </span>
              <h2 className="mt-4 text-3xl font-bold md:text-5xl">
                Crafted with
                <br />
                <span className="text-violet-400">Passion.</span>
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-8 text-slate-400 md:text-base">
                Asuma dibangun dan dikembangkan secara mandiri oleh Ditss, dengan fokus pada pengembangan bot WhatsApp, backend systems, dan aplikasi web modern.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {['WhatsApp Development', 'Backend', 'Web Development'].map(item => (
                  <span key={item} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <GlassCard className="flex items-center gap-5 p-7 md:p-9">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 via-purple-500 to-cyan-400 text-3xl font-black text-white shadow-xl shadow-violet-500/20">
                D
              </div>
              <div>
                <p className="text-xs font-semibold tracking-widest text-cyan-300">MAINTAINER</p>
                <h3 className="mt-2 text-2xl font-bold">Ditss</h3>
                <p className="mt-1 text-sm text-slate-400">Creator & Developer of Asuma</p>
                <Link href="https://github.com/asuma-labs" target="_blank" className="mt-4 inline-flex items-center gap-2 text-sm text-violet-300 hover:text-cyan-300">
                  <Github size={16} /> GitHub <ArrowUpRight size={14} />
                </Link>
              </div>
            </GlassCard>

          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-5 pb-24 pt-12 md:px-8">
          <div className="relative overflow-hidden rounded-[32px] border border-violet-300/20 bg-gradient-to-br from-violet-900/70 via-[#29205a] to-[#102c48] px-7 py-16 text-center shadow-2xl md:px-16">
            <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-violet-400/20 blur-[100px]" />

            <div className="relative">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-violet-200">
                <Bot size={28} />
              </div>

              <h2 className="mt-7 text-3xl font-bold md:text-5xl">
                Ready to explore
                <br />
                <span className="text-cyan-200">Asuma?</span>
              </h2>

              <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-violet-100/70 md:text-base">
                Mulai jelajahi berbagai fitur dan kemampuan Asuma melalui dokumentasi resmi.
              </p>

              <Link
                href="/docs"
                className="mt-9 inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-bold text-[#201744] shadow-xl transition-all hover:-translate-y-1 hover:bg-violet-100"
              >
                Get Started <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </section>

      </div>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/10 bg-[#080a17]/70">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">

          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-sm">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400">
                  <Bot size={21} />
                </div>
                <span className="text-xl font-bold">Asuma.</span>
              </Link>
              <p className="mt-5 text-sm leading-7 text-slate-500">
                Build. Automate. Experience more.
                <br />
                A smarter way to experience WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
              <div>
                <h4 className="mb-4 text-sm font-bold text-white">Platform</h4>
                <div className="space-y-3 text-sm text-slate-500">
                  <Link className="block hover:text-white" href="/">Home</Link>
                  <Link className="block hover:text-white" href="/about">About</Link>
                  <Link className="block hover:text-white" href="/docs">Documentation</Link>
                </div>
              </div>

              <div>
                <h4 className="mb-4 text-sm font-bold text-white">Community</h4>
                <div className="space-y-3 text-sm text-slate-500">
                  <a className="block hover:text-white" href="https://github.com/asuma-labs">GitHub</a>
                  <a className="block hover:text-white" href="https://tiktok.com/@asuma.id">TikTok</a>
                  <a className="block hover:text-white" href="https://asuma.my.id">Website</a>
                </div>
              </div>

              <div>
                <h4 className="mb-4 text-sm font-bold text-white">Resources</h4>
                <div className="space-y-3 text-sm text-slate-500">
                  <Link className="block hover:text-white" href="/docs">API & Docs</Link>
                  <Link className="block hover:text-white" href="/about">Contact</Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} Asuma. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              Made with <Heart size={12} className="fill-violet-400 text-violet-400" /> by Ditss
            </p>
          </div>

        </div>
      </footer>

    </main>
  );
}
