"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Archivo, Figtree, JetBrains_Mono } from "next/font/google";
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

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

// Brand Asuma: fondasi hitam-abu premium, satu aksen biru solid selaras logo dan maskot.
const sans = "font-[family-name:var(--font-figtree)]";
const display = "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7FB2F0]";

const links = [
  { name: "Beranda", href: "/" },
  { name: "Fitur", href: "#fitur" },
  { name: "Tentang", href: "/about" },
  { name: "Dashboard", href: "/login" },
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
    text: "Login lalu kelola bot dari dashboard pribadimu di asuma.my.id/[username].",
    href: "/login",
    label: "asuma.my.id/login",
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
      <Image
        src="/icons/android-chrome-192x192.png"
        alt="Logo Asuma"
        width={32}
        height={32}
        className="h-8 w-8 rounded-lg ring-1 ring-[#25272A]"
      />
      <span className="text-[15px] font-semibold tracking-tight text-[#F7F8F8]">Asuma</span>
    </Link>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#25272A] bg-[#08090A]/80 backdrop-blur-xl">
      <nav className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex h-16 items-center justify-between">
          <Logo />
          <div className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm text-[#8A8F98] transition-colors hover:bg-[#17181A] hover:text-[#F7F8F8] ${focus}`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/login"
              className={`ml-3 inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] ${focus}`}
            >
              Mulai pakai
              <ArrowRight size={15} />
            </Link>
          </div>
          <button
            onClick={() => setOpen(!open)}
            className={`flex h-10 w-10 items-center justify-center rounded-full border border-[#25272A] text-[#F7F8F8] transition-colors hover:bg-[#17181A] md:hidden ${focus}`}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
        {open && (
          <div className="space-y-1 border-t border-[#25272A] py-4 md:hidden">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-[15px] text-[#F7F8F8] transition-colors hover:bg-[#17181A] hover:text-[#F7F8F8]"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-3 text-sm font-medium text-white"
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
        className="absolute -inset-x-8 -top-10 bottom-0 bg-[#2563EB]/[0.08] blur-3xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-[#25272A] bg-[#101112] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        {/* Window chrome */}
        <div className="flex items-center gap-3 border-b border-[#25272A] px-5 py-3.5">
          <div aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <Image
            src="/icons/android-chrome-192x192.png"
            alt="Logo Asuma"
            width={28}
            height={28}
            className="h-7 w-7 rounded-md ring-1 ring-[#25272A]"
          />
          <div className="leading-tight">
            <p className="text-sm font-medium text-[#F7F8F8]">Asuma</p>
            <p className="flex items-center gap-1.5 text-xs text-[#8A8F98]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#7FB2F0]" />
              </span>
              bot aktif
            </p>
          </div>
        </div>

        <div className="space-y-3.5 px-5 py-6 text-sm">
          <div className={`flex justify-end ${msg}`} style={{ animationDelay: "0.35s" }}>
            <p className={`max-w-[80%] rounded-2xl rounded-br-md bg-[#2563EB] px-4 py-2.5 font-medium text-white ${mono}`}>
              .menu
            </p>
          </div>
          <div className={`flex justify-start ${msg}`} style={{ animationDelay: "1.05s" }}>
            <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-[#25272A] bg-[#101112] px-4 py-3 text-[#F7F8F8]">
              <p className="font-medium text-[#F7F8F8]">Halo, ini menu Asuma.</p>
              <ul className={`mt-2 space-y-1 text-xs text-[#8A8F98] ${mono}`}>
                <li>
                  <span className="text-[#7FB2F0]">.ai</span>
                  &nbsp;&nbsp;&nbsp;&nbsp;tanya asisten
                </li>
                <li>
                  <span className="text-[#7FB2F0]">.grup</span>
                  &nbsp;&nbsp;kelola grup
                </li>
                <li>
                  <span className="text-[#7FB2F0]">.unduh</span>
                  &nbsp;ambil media
                </li>
                <li>
                  <span className="text-[#7FB2F0]">.game</span>
                  &nbsp;&nbsp;main bareng
                </li>
              </ul>
            </div>
          </div>
          <div className={`flex justify-end ${msg}`} style={{ animationDelay: "1.95s" }}>
            <p className={`max-w-[80%] rounded-2xl rounded-br-md bg-[#2563EB] px-4 py-2.5 font-medium text-white ${mono}`}>
              .ai ringkas catatan rapat
            </p>
          </div>
          <div aria-hidden className="typing-bubble flex justify-start" style={{ animationDelay: "2.55s" }}>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#25272A] bg-[#101112] px-4 py-3">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#8A8F98]" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#8A8F98]" style={{ animationDelay: "0.15s" }} />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#8A8F98]" style={{ animationDelay: "0.3s" }} />
            </div>
          </div>
          <div className={`flex justify-start ${msg}`} style={{ animationDelay: "3.6s" }}>
            <p className="max-w-[85%] rounded-2xl rounded-bl-md border border-[#25272A] bg-[#101112] px-4 py-3 text-[#F7F8F8]">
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
      className={`${archivo.variable} ${figtree.variable} ${jetbrains.variable} ${sans} min-h-screen bg-[#08090A] text-[#F7F8F8] antialiased selection:bg-[#2563EB] selection:text-[#F7F8F8]`}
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
        {/* Ambient glow */}
        <div
          aria-hidden
          className="absolute left-1/2 top-[-320px] h-[560px] w-[880px] -translate-x-1/2 rounded-full bg-[#2563EB]/[0.10] blur-[140px]"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 text-center md:px-8 md:pb-28 md:pt-28">
          <Reveal>
            <p className={`flex items-center justify-center gap-2 text-[13px] text-[#8A8F98] ${mono}`}>
              <svg width="18" height="11" viewBox="0 0 18 11" fill="none" aria-hidden className="text-[#7FB2F0]">
                <path d="M1 6.5 4.5 10 11 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.5 6.5 11 10 17.5 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" transform="translate(-1.5 0)" />
              </svg>
              online, membalas perintah titik
            </p>
          </Reveal>

          <Reveal delay={90}>
            <h1 className={`mx-auto mt-8 max-w-3xl text-balance text-5xl leading-[1.04] text-[#F7F8F8] sm:text-6xl lg:text-7xl ${display}`}>
              Satu bot untuk mengurus grup, unduhan, dan{" "}
              <span className="text-[#7FB2F0]">obrolan.</span>
            </h1>
          </Reveal>

          <Reveal delay={180}>
            <p className="mx-auto mt-7 max-w-xl text-pretty text-lg leading-8 text-[#8A8F98]">
              Asuma adalah bot WhatsApp multi device. Ketik perintah di chat biasa, hasilnya
              langsung dibalas tanpa pasang aplikasi tambahan.
            </p>
          </Reveal>

          <Reveal delay={270}>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] sm:w-auto ${focus}`}
              >
                Buka Dashboard
                <ArrowRight size={17} />
              </Link>
              <Link
                href="/about"
                className={`inline-flex w-full items-center justify-center rounded-full border border-[#25272A] bg-[#101112] px-7 py-3.5 text-[15px] font-medium text-[#F7F8F8] backdrop-blur transition-colors hover:border-[#3A3D42] hover:bg-[#17181A] sm:w-auto ${focus}`}
              >
                Tentang Asuma
              </Link>
            </div>
            <div className={`mt-9 flex flex-wrap items-center justify-center gap-2 text-xs text-[#8A8F98] ${mono}`}>
              {[".ai", ".tagall", ".ytmp3", ".antilink"].map((cmd) => (
                <span
                  key={cmd}
                  className="rounded-md border border-[#25272A] bg-[#101112] px-2.5 py-1"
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
      <section id="fitur" className="relative scroll-mt-20 border-t border-[#25272A]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <p className={`text-[13px] font-medium uppercase tracking-[0.18em] text-[#7FB2F0] ${mono}`}>
              Fitur
            </p>
            <h2 className={`mt-4 max-w-2xl text-balance text-4xl text-[#F7F8F8] md:text-5xl ${display}`}>
              Apa yang bisa dilakukan Asuma
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#8A8F98]">
              Semua fitur dipanggil lewat perintah berawalan titik. Sistem dirancang agar tetap
              ringan dan responsif.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {commands.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.group} delay={index * 90} className={item.span}>
                  <article className="group relative h-full overflow-hidden rounded-2xl border border-[#25272A] bg-[#101112] p-7 transition-colors duration-300 hover:border-[#3A3D42] hover:bg-[#101112]">
                    <div
                      aria-hidden
                      className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#2563EB]/[0.08] blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <div className="relative">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#25272A] bg-[#101112] text-[#7FB2F0]">
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-6 text-xl font-semibold tracking-tight text-[#F7F8F8]">
                        {item.group}
                      </h3>
                      <p className="mt-2.5 max-w-md text-[15px] leading-7 text-[#8A8F98]">
                        {item.text}
                      </p>
                      <code
                        className={`mt-6 inline-block rounded-lg border border-[#25272A] bg-[#08090A] px-3 py-1.5 text-[13px] text-[#7FB2F0] ${mono}`}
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
      <section className="relative border-t border-[#25272A]">
        <div className="relative mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <p className={`text-[13px] font-medium uppercase tracking-[0.18em] text-[#7FB2F0] ${mono}`}>
              Ekosistem
            </p>
            <h2 className={`mt-4 max-w-2xl text-balance text-4xl text-[#F7F8F8] md:text-5xl ${display}`}>
              Dibangun untuk dipakai juga oleh developer lain
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#8A8F98]">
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
                    className={`group flex h-full flex-col justify-between rounded-2xl border border-[#25272A] bg-[#101112] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A3D42] hover:bg-[#101112] motion-reduce:hover:translate-y-0 ${focus}`}
                  >
                    <div>
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#25272A] bg-[#101112] text-[#F7F8F8]">
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-6 text-xl font-semibold tracking-tight text-[#F7F8F8]">
                        {item.name}
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-7 text-[#8A8F98]">{item.text}</p>
                    </div>
                    <p className={`mt-10 flex items-center justify-between text-[13px] text-[#8A8F98] transition-colors group-hover:text-[#F7F8F8] ${mono}`}>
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
          <div className="grid items-center gap-8 rounded-3xl border border-[#25272A] bg-[#101112] p-8 md:grid-cols-[auto_1fr] md:gap-12 md:p-12">
            <span className={`flex h-24 w-24 items-center justify-center rounded-3xl rounded-bl-none bg-[#101112] text-4xl text-[#7FB2F0] ring-1 ring-[#25272A] ${display}`}>
              D
            </span>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-[#F7F8F8] md:text-4xl">
                Dibuat sendirian oleh Ditss
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#8A8F98]">
                Asuma dibangun dan dirawat secara mandiri, mulai dari bot WhatsApp, backend,
                sampai web yang kamu lihat sekarang. Kode dan proyek lainnya ada di GitHub.
              </p>
              <a
                href="https://github.com/asuma-labs"
                target="_blank"
                rel="noreferrer"
                className={`mt-6 inline-flex items-center gap-2 rounded-full text-[15px] font-medium text-[#7FB2F0] transition-colors hover:text-[#A8C9F7] ${focus}`}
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
          <div className="relative overflow-hidden rounded-3xl border border-[#25272A] bg-[#101112] px-8 py-16 text-center md:py-20">
            <div
              aria-hidden
              className="absolute left-1/2 top-[-180px] h-[320px] w-[560px] -translate-x-1/2 rounded-full bg-[#2563EB]/[0.10] blur-[110px]"
            />
            <div className="relative">
              <h2 className={`mx-auto max-w-xl text-balance text-4xl text-[#F7F8F8] md:text-5xl ${display}`}>
                Pasang Asuma di grupmu hari ini
              </h2>
              <p className="mx-auto mt-5 max-w-md text-base leading-7 text-[#8A8F98]">
                Gratis, cepat, dan selalu online. Mulai dari dashboard, bot siap dipakai dalam
                hitungan menit.
              </p>
              <Link
                href="/login"
                className={`mt-9 inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-8 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] ${focus}`}
              >
                Buka Dashboard
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#25272A]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <div className="flex flex-col justify-between gap-12 md:flex-row">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-5 text-sm leading-7 text-[#8A8F98]">
                Bot WhatsApp multi device untuk grup, unduhan, dan asisten AI.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
              <div>
                <h4 className="mb-4 text-sm font-medium text-[#F7F8F8]">Platform</h4>
                <div className="space-y-3 text-sm text-[#8A8F98]">
                  <Link className="block transition-colors hover:text-[#F7F8F8]" href="/">
                    Beranda
                  </Link>
                  <Link className="block transition-colors hover:text-[#F7F8F8]" href="/about">
                    Tentang
                  </Link>
                  <Link
                    className="block transition-colors hover:text-[#F7F8F8]"
                    href="/login"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
              <div>
                <h4 className="mb-4 text-sm font-medium text-[#F7F8F8]">Komunitas</h4>
                <div className="space-y-3 text-sm text-[#8A8F98]">
                  <a
                    className="block transition-colors hover:text-[#F7F8F8]"
                    href="https://github.com/asuma-labs"
                  >
                    GitHub
                  </a>
                  <a
                    className="block transition-colors hover:text-[#F7F8F8]"
                    href="https://tiktok.com/@asuma.id"
                  >
                    TikTok
                  </a>
                  <a
                    className="block transition-colors hover:text-[#F7F8F8]"
                    href="https://asuma.my.id"
                  >
                    Website
                  </a>
                </div>
              </div>
              <div>
                <h4 className="mb-4 text-sm font-medium text-[#F7F8F8]">Sumber daya</h4>
                <div className="space-y-3 text-sm text-[#8A8F98]">
                  <a
                    className="block transition-colors hover:text-[#F7F8F8]"
                    href="https://api.asuma.my.id"
                  >
                    API
                  </a>
                  <a
                    className="block transition-colors hover:text-[#F7F8F8]"
                    href="https://github.com/asuma-labs"
                  >
                    Panduan
                  </a>
                  <Link className="block transition-colors hover:text-[#F7F8F8]" href="/about">
                    Kontak
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-14 flex flex-col justify-between gap-3 border-t border-[#25272A] pt-8 text-[13px] text-[#8A8F98] sm:flex-row">
            <p>© {new Date().getFullYear()} Asuma. Hak cipta dilindungi.</p>
            <p>Dibuat oleh Ditss</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
