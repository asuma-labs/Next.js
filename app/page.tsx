"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Github,
  Menu,
  MessageSquare,
  Shield,
  Terminal,
  Users,
  X,
  Zap,
} from "lucide-react";

const sans = "font-[family-name:var(--font-geist-sans)]";
const mono = "font-[family-name:var(--font-geist-mono)]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300";

const links = [
  { name: "Beranda", href: "/" },
  { name: "Fitur", href: "#fitur" },
  { name: "Tentang", href: "/about" },
  { name: "Dashboard", href: "https://db.asuma.my.id" },
];

const commands = [
  {
    group: "Asisten AI",
    text: "Tanya apa saja, minta dibuatkan caption, ringkasan, atau terjemahan tanpa keluar dari WhatsApp.",
    cmd: ".ai buatkan caption jualan kopi",
    icon: MessageSquare,
    span: "lg:col-span-2",
  },
  {
    group: "Kelola Grup",
    text: "Sebut semua anggota, keluarkan anggota, dan atur siapa yang boleh bicara dari satu perintah.",
    cmd: ".tagall rapat jam 8",
    icon: Users,
    span: "",
  },
  {
    group: "Unduh Media",
    text: "Kirim tautan video atau lagu, bot membalas dengan filenya secara langsung.",
    cmd: ".ytmp3 https://youtu.be/...",
    icon: Download,
    span: "",
  },
  {
    group: "Proteksi Grup",
    text: "Blokir tautan dan spam sebelum merusak obrolan grup secara otomatis.",
    cmd: ".antilink on",
    icon: Shield,
    span: "lg:col-span-2",
  },
];

const ecosystem = [
  {
    name: "Asuma API",
    text: "REST API untuk dipakai di bot atau aplikasimu sendiri.",
    href: "https://api.asuma.my.id",
    label: "api.asuma.my.id",
    icon: Terminal,
  },
  {
    name: "Dashboard",
    text: "Panel untuk memantau dan mengatur bot dari browser.",
    href: "https://db.asuma.my.id",
    label: "db.asuma.my.id",
    icon: Zap,
  },
  {
    name: "GitHub",
    text: "Repositori open source untuk pengembangan lebih lanjut.",
    href: "https://github.com/asuma-labs",
    label: "github.com/asuma-labs",
    icon: Github,
  },
];

/** Fades content in when it scrolls into view. Static when reduced motion is on. */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function Logo() {
  return (
    <Link href="/" className={`group flex items-center gap-2.5 rounded-full ${focus}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-b from-emerald-300 to-emerald-500 text-sm font-bold text-zinc-950 shadow-[0_0_24px_rgba(52,211,153,0.35)] transition-shadow group-hover:shadow-[0_0_32px_rgba(52,211,153,0.55)]">
        A
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-white">Asuma</span>
    </Link>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-zinc-950/70 backdrop-blur-xl">
      <nav className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex h-16 items-center justify-between">
          <Logo />
          <div className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white ${focus}`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="https://db.asuma.my.id"
              className={`ml-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200 ${focus}`}
            >
              Mulai pakai
              <ArrowRight size={15} />
            </Link>
          </div>
          <button
            onClick={() => setOpen(!open)}
            className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-300 transition-colors hover:bg-white/[0.06] md:hidden ${focus}`}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
        {open && (
          <div className="space-y-1 border-t border-white/[0.06] py-4 md:hidden">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-[15px] text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="https://db.asuma.my.id"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-3 text-sm font-medium text-zinc-950"
            >
              Mulai pakai
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

function ChatPreview() {
  const msg = "chat-msg";

  return (
    <div className="relative mx-auto w-full max-w-xl">
      {/* Glow */}
      <div
        aria-hidden
        className="absolute -inset-x-8 -top-10 bottom-0 bg-gradient-to-b from-emerald-400/[0.14] via-violet-500/[0.08] to-transparent blur-3xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        {/* Window chrome */}
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-3.5">
          <div aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-b from-emerald-300 to-emerald-500 text-xs font-bold text-zinc-950">
            A
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium text-white">Asuma</p>
            <p className="flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              bot aktif
            </p>
          </div>
        </div>

        <div className="space-y-3.5 px-5 py-6 text-sm">
          <div className={`flex justify-end ${msg}`} style={{ animationDelay: "0.35s" }}>
            <p className={`max-w-[80%] rounded-2xl rounded-br-md bg-emerald-400 px-4 py-2.5 font-medium text-zinc-950 ${mono}`}>
              .menu
            </p>
          </div>
          <div className={`flex justify-start ${msg}`} style={{ animationDelay: "1.05s" }}>
            <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-white/[0.06] bg-white/[0.05] px-4 py-3 text-zinc-200">
              <p className="font-medium text-white">Halo, ini menu Asuma.</p>
              <ul className={`mt-2 space-y-1 text-xs text-zinc-400 ${mono}`}>
                <li>
                  <span className="text-emerald-300">.ai</span>
                  &nbsp;&nbsp;&nbsp;&nbsp;tanya asisten
                </li>
                <li>
                  <span className="text-emerald-300">.grup</span>
                  &nbsp;&nbsp;kelola grup
                </li>
                <li>
                  <span className="text-emerald-300">.unduh</span>
                  &nbsp;ambil media
                </li>
                <li>
                  <span className="text-emerald-300">.game</span>
                  &nbsp;&nbsp;main bareng
                </li>
              </ul>
            </div>
          </div>
          <div className={`flex justify-end ${msg}`} style={{ animationDelay: "1.95s" }}>
            <p className={`max-w-[80%] rounded-2xl rounded-br-md bg-emerald-400 px-4 py-2.5 font-medium text-zinc-950 ${mono}`}>
              .ai ringkas catatan rapat
            </p>
          </div>
          <div aria-hidden className="typing-bubble flex justify-start" style={{ animationDelay: "2.55s" }}>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/[0.06] bg-white/[0.05] px-4 py-3">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-zinc-400" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-zinc-400" style={{ animationDelay: "0.15s" }} />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-zinc-400" style={{ animationDelay: "0.3s" }} />
            </div>
          </div>
          <div className={`flex justify-start ${msg}`} style={{ animationDelay: "3.6s" }}>
            <p className="max-w-[85%] rounded-2xl rounded-bl-md border border-white/[0.06] bg-white/[0.05] px-4 py-3 text-zinc-200">
              Kirim catatannya di sini, aku buatkan ringkasan lima poin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main
      className={`${sans} min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-emerald-400 selection:text-zinc-950`}
    >
      <style>{`
        @keyframes chat-in { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: none; } }
        .chat-msg { opacity: 0; animation: chat-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes typing-bubble {
          0% { opacity: 0; transform: translateY(8px); max-height: 0; margin-bottom: -14px; }
          15% { opacity: 1; transform: none; max-height: 48px; margin-bottom: 0; }
          82% { opacity: 1; max-height: 48px; margin-bottom: 0; }
          100% { opacity: 0; max-height: 0; margin-bottom: -14px; }
        }
        .typing-bubble { opacity: 0; overflow: hidden; animation: typing-bubble 1.15s ease-in-out both; }
        @keyframes typing-dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.4; } 30% { transform: translateY(-3px); opacity: 1; } }
        .typing-dot { animation: typing-dot 1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .chat-msg { opacity: 1; animation: none; }
          .typing-bubble { display: none; animation: none; }
          .typing-dot { animation: none; }
        }
      `}</style>

      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Grid pattern */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,black,transparent)]"
        />
        {/* Ambient glow */}
        <div
          aria-hidden
          className="absolute left-1/2 top-[-320px] h-[560px] w-[880px] -translate-x-1/2 rounded-full bg-emerald-400/[0.13] blur-[140px]"
        />
        <div
          aria-hidden
          className="absolute right-[-180px] top-40 h-[380px] w-[380px] rounded-full bg-violet-500/[0.1] blur-[120px]"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 text-center md:px-8 md:pb-28 md:pt-28">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-3 pr-4 text-[13px] text-zinc-300 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Bot aktif — siap dipakai di grupmu
            </span>
          </Reveal>

          <Reveal delay={90}>
            <h1 className="mx-auto mt-8 max-w-3xl text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="bg-gradient-to-b from-white via-white to-zinc-500 bg-clip-text text-transparent">
                Satu bot untuk mengurus grup, unduhan, dan{" "}
              </span>
              <span className="bg-gradient-to-r from-emerald-300 to-teal-400 bg-clip-text text-transparent">
                obrolan.
              </span>
            </h1>
          </Reveal>

          <Reveal delay={180}>
            <p className="mx-auto mt-7 max-w-xl text-pretty text-lg leading-8 text-zinc-400">
              Asuma adalah bot WhatsApp multi device. Ketik perintah di chat biasa, hasilnya
              langsung dibalas tanpa pasang aplikasi tambahan.
            </p>
          </Reveal>

          <Reveal delay={270}>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="https://db.asuma.my.id"
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-medium text-zinc-950 shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_12px_40px_-12px_rgba(255,255,255,0.45)] transition-all hover:bg-zinc-200 sm:w-auto ${focus}`}
              >
                Buka Dashboard
                <ArrowRight size={17} />
              </Link>
              <Link
                href="/about"
                className={`inline-flex w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-7 py-3.5 text-[15px] font-medium text-zinc-100 backdrop-blur transition-colors hover:border-white/20 hover:bg-white/[0.08] sm:w-auto ${focus}`}
              >
                Tentang Asuma
              </Link>
            </div>
            <div className={`mt-9 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500 ${mono}`}>
              {[".ai", ".tagall", ".ytmp3", ".antilink"].map((cmd) => (
                <span
                  key={cmd}
                  className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1"
                >
                  {cmd}
                </span>
              ))}
              <span className="px-1">dan 100+ perintah lainnya</span>
            </div>
          </Reveal>

          <Reveal delay={150} className="mt-16 md:mt-20">
            <ChatPreview />
          </Reveal>
        </div>
      </section>

      {/* Fitur */}
      <section id="fitur" className="relative scroll-mt-20 border-t border-white/[0.06]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <p className={`text-[13px] font-medium uppercase tracking-[0.18em] text-emerald-300 ${mono}`}>
              Fitur
            </p>
            <h2 className="mt-4 max-w-2xl text-balance text-4xl font-semibold tracking-tight text-white md:text-5xl">
              Apa yang bisa dilakukan Asuma
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400">
              Semua fitur dipanggil lewat perintah berawalan titik. Sistem dirancang agar tetap
              ringan dan responsif.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {commands.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.group} delay={index * 90} className={item.span}>
                  <article className="group relative h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 transition-colors duration-300 hover:border-white/[0.16] hover:bg-white/[0.04]">
                    <div
                      aria-hidden
                      className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-400/[0.07] blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <div className="relative">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300">
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">
                        {item.group}
                      </h3>
                      <p className="mt-2.5 max-w-md text-[15px] leading-7 text-zinc-400">
                        {item.text}
                      </p>
                      <code
                        className={`mt-6 inline-block rounded-lg border border-white/[0.08] bg-zinc-900/80 px-3 py-1.5 text-[13px] text-emerald-300 ${mono}`}
                      >
                        {item.cmd}
                      </code>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ekosistem */}
      <section className="relative border-t border-white/[0.06]">
        <div
          aria-hidden
          className="absolute left-1/2 top-0 h-[320px] w-[720px] -translate-x-1/2 rounded-full bg-violet-500/[0.07] blur-[130px]"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <p className={`text-[13px] font-medium uppercase tracking-[0.18em] text-emerald-300 ${mono}`}>
              Ekosistem
            </p>
            <h2 className="mt-4 max-w-2xl text-balance text-4xl font-semibold tracking-tight text-white md:text-5xl">
              Dibangun untuk dipakai juga oleh developer lain
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400">
              Di luar bot, Asuma punya API dan dashboard yang bisa kamu pakai sendiri.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {ecosystem.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.name} delay={index * 90}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`group flex h-full flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.16] hover:bg-white/[0.04] motion-reduce:hover:translate-y-0 ${focus}`}
                  >
                    <div>
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200">
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">
                        {item.name}
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-7 text-zinc-400">{item.text}</p>
                    </div>
                    <p className={`mt-10 flex items-center justify-between text-[13px] text-zinc-500 transition-colors group-hover:text-zinc-300 ${mono}`}>
                      {item.label}
                      <ArrowUpRight
                        size={16}
                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                      />
                    </p>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tentang pembuat */}
      <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
        <Reveal>
          <div className="grid items-center gap-8 rounded-3xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-white/[0.015] p-8 md:grid-cols-[auto_1fr] md:gap-12 md:p-12">
            <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-b from-zinc-700 to-zinc-900 text-4xl font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] ring-1 ring-white/10">
              D
            </span>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
                Dibuat sendirian oleh Ditss
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-zinc-400">
                Asuma dibangun dan dirawat secara mandiri, mulai dari bot WhatsApp, backend,
                sampai web yang kamu lihat sekarang. Kode dan proyek lainnya ada di GitHub.
              </p>
              <a
                href="https://github.com/asuma-labs"
                target="_blank"
                rel="noreferrer"
                className={`mt-6 inline-flex items-center gap-2 rounded-full text-[15px] font-medium text-emerald-300 transition-colors hover:text-emerald-200 ${focus}`}
              >
                <Github size={17} />
                github.com/asuma-labs
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24 md:px-8 md:pb-32">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.02] px-8 py-16 text-center md:py-20">
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_65%_80%_at_50%_50%,black,transparent)]"
            />
            <div
              aria-hidden
              className="absolute left-1/2 top-[-180px] h-[320px] w-[560px] -translate-x-1/2 rounded-full bg-emerald-400/[0.16] blur-[110px]"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-xl text-balance text-4xl font-semibold tracking-tight text-white md:text-5xl">
                Pasang Asuma di grupmu hari ini
              </h2>
              <p className="mx-auto mt-5 max-w-md text-base leading-7 text-zinc-400">
                Gratis, cepat, dan selalu online. Mulai dari dashboard, bot siap dipakai dalam
                hitungan menit.
              </p>
              <Link
                href="https://db.asuma.my.id"
                className={`mt-9 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-[15px] font-medium text-zinc-950 shadow-[0_12px_40px_-12px_rgba(255,255,255,0.45)] transition-colors hover:bg-zinc-200 ${focus}`}
              >
                Buka Dashboard
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <div className="flex flex-col justify-between gap-12 md:flex-row">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-5 text-sm leading-7 text-zinc-500">
                Bot WhatsApp multi device untuk grup, unduhan, dan asisten AI.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
              <div>
                <h4 className="mb-4 text-sm font-medium text-white">Platform</h4>
                <div className="space-y-3 text-sm text-zinc-500">
                  <Link className="block transition-colors hover:text-white" href="/">
                    Beranda
                  </Link>
                  <Link className="block transition-colors hover:text-white" href="/about">
                    Tentang
                  </Link>
                  <Link
                    className="block transition-colors hover:text-white"
                    href="https://db.asuma.my.id"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
              <div>
                <h4 className="mb-4 text-sm font-medium text-white">Komunitas</h4>
                <div className="space-y-3 text-sm text-zinc-500">
                  <a
                    className="block transition-colors hover:text-white"
                    href="https://github.com/asuma-labs"
                  >
                    GitHub
                  </a>
                  <a
                    className="block transition-colors hover:text-white"
                    href="https://tiktok.com/@asuma.id"
                  >
                    TikTok
                  </a>
                  <a
                    className="block transition-colors hover:text-white"
                    href="https://asuma.my.id"
                  >
                    Website
                  </a>
                </div>
              </div>
              <div>
                <h4 className="mb-4 text-sm font-medium text-white">Sumber daya</h4>
                <div className="space-y-3 text-sm text-zinc-500">
                  <a
                    className="block transition-colors hover:text-white"
                    href="https://api.asuma.my.id"
                  >
                    API
                  </a>
                  <a
                    className="block transition-colors hover:text-white"
                    href="https://github.com/asuma-labs"
                  >
                    Panduan
                  </a>
                  <Link className="block transition-colors hover:text-white" href="/about">
                    Kontak
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/[0.06] pt-8 text-[13px] text-zinc-600 sm:flex-row">
            <p>© {new Date().getFullYear()} Asuma. Hak cipta dilindungi.</p>
            <p>Dibuat oleh Ditss</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
