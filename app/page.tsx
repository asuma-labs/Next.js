"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Archivo, Figtree, JetBrains_Mono } from "next/font/google";
import { Menu, X, ArrowUpRight, Github, Terminal, Shield, Download, MessageSquare } from "lucide-react";
import { annotate } from "rough-notation";
import Lottie from "lottie-react";
import * as THREE from "three";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

const display = "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight leading-[1.02] [font-stretch:115%]";
const mono = "font-[family-name:var(--font-jetbrains)]";
const piece = "[clip-path:polygon(50%_0,93%_16%,100%_100%,0_100%,7%_16%)]";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2740C9]";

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
  },
  {
    group: "Kelola Grup",
    text: "Sebut semua anggota, keluarkan anggota, dan atur siapa yang boleh bicara dari satu perintah.",
    cmd: ".tagall rapat jam 8",
    icon: Terminal,
  },
  {
    group: "Unduh Media",
    text: "Kirim tautan video atau lagu, bot membalas dengan filenya secara langsung.",
    cmd: ".ytmp3 https://youtu.be/...",
    icon: Download,
  },
  {
    group: "Proteksi Grup",
    text: "Blokir tautan dan spam sebelum merusak obrolan grup secara otomatis.",
    cmd: ".antilink on",
    icon: Shield,
  },
];

const ecosystem = [
  {
    name: "Asuma API",
    text: "REST API untuk dipakai di bot atau aplikasimu sendiri.",
    href: "https://api.asuma.my.id",
    label: "api.asuma.my.id",
  },
  {
    name: "Dashboard",
    text: "Panel untuk memantau dan mengatur bot dari browser.",
    href: "https://db.asuma.my.id",
    label: "db.asuma.my.id",
  },
  {
    name: "GitHub",
    text: "Repositori open source untuk pengembangan lebih lanjut.",
    href: "https://github.com/asuma-labs",
    label: "github.com/asuma-labs",
  },
];

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-3 ${focus}`}>
      <span className={`flex h-10 w-9 items-end justify-center bg-[#2740C9] pb-1.5 text-lg text-[#E6E4DD] ${piece} ${display}`}>
        A
      </span>
      <span className={`text-xl ${display} ${dark ? "text-[#E6E4DD]" : "text-[#1F2430]"}`}>Asuma</span>
    </Link>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-[#1F2430] bg-[#E6E4DD]">
      <nav className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex h-16 items-center justify-between">
          <Logo />
          <div className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium text-[#1F2430] underline-offset-8 hover:underline hover:decoration-[#2740C9] hover:decoration-4 ${focus}`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="https://db.asuma.my.id"
              className={`border-2 border-[#1F2430] bg-[#2740C9] px-5 py-2 text-sm font-bold text-[#E6E4DD] shadow-[3px_3px_0_#1F2430] transition-shadow hover:shadow-[1px_1px_0_#1F2430] ${focus}`}
            >
              Mulai pakai
            </Link>
          </div>
          <button
            onClick={() => setOpen(!open)}
            className={`flex h-10 w-10 items-center justify-center border-2 border-[#1F2430] text-[#1F2430] md:hidden ${focus}`}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && (
          <div className="space-y-1 border-t-2 border-[#1F2430] py-4 md:hidden">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block px-2 py-3 text-base font-medium text-[#1F2430]"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="https://db.asuma.my.id"
              onClick={() => setOpen(false)}
              className="mt-2 block border-2 border-[#1F2430] bg-[#2740C9] px-4 py-3 text-center text-sm font-bold text-[#E6E4DD]"
            >
              Mulai pakai
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

function VantaBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const [vantaEffect, setVantaEffect] = useState<any>(null);

  useEffect(() => {
    if (!vantaEffect && typeof window !== "undefined") {
      const effect = (window as any).VANTA.NET({
        el: ref.current,
        THREE: THREE,
        colors: [0x1F2430, 0x2740C9],
        backgroundColor: 0xE6E4DD,
        points: 10,
        maxDistance: 20,
        spacing: 16,
      });
      setVantaEffect(effect);
    }
    return () => {
      if (vantaEffect) vantaEffect.destroy();
    };
  }, [vantaEffect]);

  return <div ref={ref} className="absolute inset-0 z-0 opacity-40 pointer-events-none" />;
}

function HighlightText({ text, highlightWord }: { text: string; highlightWord: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (ref.current) {
      const annotation = annotate(ref.current, {
        type: "highlight",
        color: "#F4B400",
        padding: 4,
        strokeWidth: 2,
        animationDuration: 800,
      });
      annotation.show();
    }
  }, []);

  const parts = text.split(highlightWord);
  return (
    <span>
      {parts[0]}
      <span ref={ref} className="text-[#1F2430]">
        {highlightWord}
      </span>
      {parts[1]}
    </span>
  );
}

function ChatPreview() {
  const rise = "motion-safe:animate-[rise_0.5s_ease-out_both]";

  return (
    <div className="relative mx-auto w-full max-w-[440px] z-10">
      <div className="border-2 border-[#1F2430] bg-[#1F2430] shadow-[8px_8px_0_#2740C9]">
        <div className="flex items-center gap-3 border-b border-[#E6E4DD]/20 px-4 py-3">
          <span className={`flex h-9 w-8 items-end justify-center bg-[#2740C9] pb-1 text-sm text-[#E6E4DD] ${piece} ${display}`}>
            A
          </span>
          <div>
            <p className="text-sm font-bold text-[#E6E4DD]">Asuma</p>
            <p className="text-xs text-[#E6E4DD]/60">bot aktif</p>
          </div>
        </div>
        <div className="space-y-4 px-4 py-6 text-sm">
          <div className={`flex justify-end ${rise}`} style={{ animationDelay: "0.3s" }}>
            <p className={`max-w-[80%] bg-[#2740C9] px-4 py-2.5 text-[#E6E4DD] ${mono}`}>.menu</p>
          </div>
          <div className={`flex justify-start ${rise}`} style={{ animationDelay: "1s" }}>
            <div className="max-w-[88%] bg-[#E6E4DD] px-4 py-3 text-[#1F2430]">
              <p className="font-semibold">Halo, ini menu Asuma.</p>
              <ul className={`mt-2 space-y-1 text-xs ${mono}`}>
                <li>.ai &nbsp;&nbsp;&nbsp;&nbsp;tanya asisten</li>
                <li>.grup &nbsp;&nbsp;kelola grup</li>
                <li>.unduh &nbsp;ambil media</li>
                <li>.game &nbsp;&nbsp;main bareng</li>
              </ul>
            </div>
          </div>
          <div className={`flex justify-end ${rise}`} style={{ animationDelay: "1.9s" }}>
            <p className={`max-w-[80%] bg-[#2740C9] px-4 py-2.5 text-[#E6E4DD] ${mono}`}>.ai ringkas catatan rapat</p>
          </div>
          <div className={`flex justify-start ${rise}`} style={{ animationDelay: "2.6s" }}>
            <p className="max-w-[88%] bg-[#E6E4DD] px-4 py-3 text-[#1F2430]">
              Kirim catatannya di sini, aku buatkan ringkasan lima poin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-4">
      {commands.map((item, index) => {
        const Icon = item.icon;
        const isOpen = openIndex === index;
        return (
          <div
            key={item.group}
            className="border-2 border-[#1F2430] bg-[#F3F2EE] overflow-hidden transition-all duration-300 hover:shadow-[4px_4px_0_#1F2430]"
          >
            <button
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="w-full flex items-center justify-between p-5 text-left"
            >
              <div className="flex items-center gap-4">
                <Icon className="w-6 h-6 text-[#2740C9]" />
                <span className={`text-xl ${display} text-[#1F2430]`}>{item.group}</span>
              </div>
              <ArrowUpRight
                className={`w-5 h-5 text-[#1F2430] transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
              />
            </button>
            <div
              className={`transition-all duration-300 ease-in-out ${
                isOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0"
              } overflow-hidden border-t-2 border-[#1F2430]`}
            >
              <div className="p-5">
                <p className="text-base leading-7 text-[#4A4F5C] mb-3">{item.text}</p>
                <code className={`inline-block bg-[#1F2430] px-3 py-1.5 text-sm text-[#F4B400] ${mono}`}>
                  {item.cmd}
                </code>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  return (
    <main
      className={`${archivo.variable} ${figtree.variable} ${jetbrains.variable} min-h-screen bg-[#E6E4DD] font-[family-name:var(--font-figtree)] text-[#1F2430] selection:bg-[#2740C9] selection:text-[#E6E4DD]`}
    >
      <style>{`@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
      <Navbar />

      <section className="relative mx-auto max-w-6xl px-5 pb-24 pt-16 md:px-8 md:pb-32 md:pt-24 overflow-hidden">
        <VantaBackground />
        <div className="relative z-10 grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className={`text-5xl sm:text-6xl lg:text-7xl ${display}`}>
              <HighlightText text="Satu bot untuk mengurus grup, unduhan, dan obrolan." highlightWord="obrolan" />
            </h1>
            <p className="mt-8 max-w-[34rem] text-lg leading-8 text-[#4A4F5C]">
              Asuma adalah bot WhatsApp multi device. Ketik perintah di chat biasa, hasilnya langsung dibalas tanpa pasang aplikasi tambahan.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="https://db.asuma.my.id"
                className={`inline-flex items-center justify-center gap-2 border-2 border-[#1F2430] bg-[#2740C9] px-7 py-4 text-base font-bold text-[#E6E4DD] shadow-[4px_4px_0_#1F2430] transition-shadow hover:shadow-[1px_1px_0_#1F2430] ${focus}`}
              >
                Buka Dashboard
                <ArrowUpRight size={18} />
              </Link>
              <Link
                href="/about"
                className={`inline-flex items-center justify-center border-2 border-[#1F2430] px-7 py-4 text-base font-bold hover:bg-[#1F2430] hover:text-[#E6E4DD] ${focus}`}
              >
                Tentang Asuma
              </Link>
            </div>
          </div>
          <ChatPreview />
        </div>
      </section>

      <section id="fitur" className="scroll-mt-20 border-y-2 border-[#1F2430] bg-[#F3F2EE]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className={`text-4xl md:text-5xl ${display}`}>Apa yang bisa dilakukan Asuma</h2>
              <p className="mt-6 max-w-sm text-base leading-7 text-[#4A4F5C]">
                Semua fitur dipanggil lewat perintah berawalan titik. Sistem dirancang agar tetap ringan dan responsif.
              </p>
              <div className="mt-8 w-full max-w-xs">
                <Lottie
                  animationData={{
                    v: "5.12.2",
                    fr: 30,
                    ip: 0,
                    op: 60,
                    w: 200,
                    h: 200,
                    nm: "Tech Loop",
                    assets: [],
                    layers: [
                      {
                        ddd: 0,
                        ind: 1,
                        ty: 4,
                        nm: "Shape",
                        sr: 1,
                        ks: {
                          o: { a: 0, k: 100 },
                          r: { a: 1, k: [{ i: { x: 0.5, y: 0.5 }, o: { x: 0.5, y: 0.5 }, t: 0, s: [0] }, { t: 60, s: [360] }] },
                          p: { a: 0, k: [100, 100, 0] },
                          a: { a: 0, k: [0, 0, 0] },
                          s: { a: 0, k: [100, 100, 100] },
                        },
                        shapes: [
                          {
                            ty: "el",
                            p: { a: 0, k: [0, 0] },
                            s: { a: 0, k: [80, 80] },
                          },
                        ],
                      },
                    ],
                  }}
                  loop={true}
                  autoplay={true}
                  style={{ width: "100%", height: "auto" }}
                />
              </div>
            </div>
            <FeatureAccordion />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <h2 className={`max-w-2xl text-4xl md:text-5xl ${display}`}>
          Dibangun untuk dipakai juga oleh developer lain
        </h2>
        <p className="mt-6 max-w-xl text-base leading-7 text-[#4A4F5C]">
          Di luar bot, Asuma punya API dan dashboard yang bisa kamu pakai sendiri.
        </p>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {ecosystem.map((item) => {
            const external = item.href.startsWith("http");
            const className = `group flex h-full flex-col justify-between border-2 border-[#1F2430] bg-[#F3F2EE] p-7 hover:bg-[#2740C9] hover:text-[#E6E4DD] transition-colors ${focus}`;
            const body = (
              <>
                <div>
                  <h3 className={`text-2xl ${display}`}>{item.name}</h3>
                  <p className="mt-3 text-base leading-7 text-[#4A4F5C] group-hover:text-[#E6E4DD]/80">{item.text}</p>
                </div>
                <p className={`mt-10 flex items-center justify-between text-sm font-medium ${mono}`}>
                  {item.label}
                  <ArrowUpRight size={18} />
                </p>
              </>
            );
            return external ? (
              <a key={item.name} href={item.href} target="_blank" rel="noreferrer" className={className}>
                {body}
              </a>
            ) : (
              <Link key={item.name} href={item.href} className={className}>
                {body}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
        <div className="grid items-center gap-10 border-2 border-[#1F2430] bg-[#F3F2EE] p-8 md:grid-cols-[auto_1fr] md:p-12 shadow-[6px_6px_0_#1F2430]">
          <span className={`flex h-28 w-24 items-end justify-center bg-[#1F2430] pb-3 text-5xl text-[#2740C9] ${piece} ${display}`}>
            D
          </span>
          <div>
            <h2 className={`text-3xl md:text-4xl ${display}`}>Dibuat sendirian oleh Ditss</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-[#4A4F5C]">
              Asuma dibangun dan dirawat secara mandiri, mulai dari bot WhatsApp, backend, sampai web yang kamu lihat sekarang. Kode dan proyek lainnya ada di GitHub.
            </p>
            <a
              href="https://github.com/asuma-labs"
              target="_blank"
              rel="noreferrer"
              className={`mt-6 inline-flex items-center gap-2 text-base font-bold text-[#2740C9] underline underline-offset-4 hover:text-[#1F2430] ${focus}`}
            >
              <Github size={18} />
              github.com/asuma-labs
            </a>
          </div>
        </div>
      </section>

      <section className="bg-[#1F2430]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-16 md:flex-row md:items-center md:px-8 md:py-20">
          <h2 className={`max-w-xl text-4xl text-[#E6E4DD] md:text-5xl ${display}`}>
            Pasang Asuma di grupmu hari ini
          </h2>
          <Link
            href="https://db.asuma.my.id"
            className={`inline-flex items-center gap-2 border-2 border-[#2740C9] bg-[#2740C9] px-8 py-4 text-base font-bold text-[#E6E4DD] shadow-[4px_4px_0_#E6E4DD] transition-shadow hover:shadow-[1px_1px_0_#E6E4DD] ${focus}`}
          >
            Buka Dashboard
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="border-t-2 border-[#E6E4DD]/20 bg-[#1F2430] text-[#E6E4DD]">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-xs">
              <Logo dark />
              <p className="mt-5 text-sm leading-7 text-[#E6E4DD]/60">
                Bot WhatsApp multi device untuk grup, unduhan, dan asisten AI.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
              <div>
                <h4 className={`mb-4 text-sm ${display}`}>Platform</h4>
                <div className="space-y-3 text-sm text-[#E6E4DD]/60">
                  <Link className="block hover:text-[#2740C9]" href="/">Beranda</Link>
                  <Link className="block hover:text-[#2740C9]" href="/about">Tentang</Link>
                  <Link className="block hover:text-[#2740C9]" href="https://db.asuma.my.id">Dashboard</Link>
                </div>
              </div>
              <div>
                <h4 className={`mb-4 text-sm ${display}`}>Komunitas</h4>
                <div className="space-y-3 text-sm text-[#E6E4DD]/60">
                  <a className="block hover:text-[#2740C9]" href="https://github.com/asuma-labs">GitHub</a>
                  <a className="block hover:text-[#2740C9]" href="https://tiktok.com/@asuma.id">TikTok</a>
                  <a className="block hover:text-[#2740C9]" href="https://asuma.my.id">Website</a>
                </div>
              </div>
              <div>
                <h4 className={`mb-4 text-sm ${display}`}>Sumber daya</h4>
                <div className="space-y-3 text-sm text-[#E6E4DD]/60">
                  <a className="block hover:text-[#2740C9]" href="https://api.asuma.my.id">API</a>
                  <a className="block hover:text-[#2740C9]" href="https://github.com/asuma-labs">Panduan</a>
                  <Link className="block hover:text-[#2740C9]" href="/about">Kontak</Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E6E4DD]/20 pt-7 text-xs text-[#E6E4DD]/60 sm:flex-row">
            <p>© {new Date().getFullYear()} Asuma. Hak cipta dilindungi.</p>
            <p>Dibuat oleh Ditss</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
