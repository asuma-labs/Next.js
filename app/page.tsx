"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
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
// Komposisi editorial: hairline sebagai struktur, label mono teknis, rata kiri dominan.
const sans = "font-[family-name:var(--font-figtree)]";
const display = "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]";

const links = [
  { name: "Beranda", href: "/" },
  { name: "Fitur", href: "#fitur" },
  { name: "Tentang", href: "/about" },
  { name: "Dashboard", href: "/login" },
];

const commands = [
  {
    group: "Asisten AI",
    text: "Bisa diminta bikin caption, ringkas, atau sekadar ngobrol. Kadang jawabannya lumayan, kadang lucu.",
    cmd: ".ai buatkan caption jualan kopi",
    icon: MessageSquare,
  },
  {
    group: "Kelola Grup",
    text: "Buat yang males ngetik satu-satu. Sekali perintah, semua anggota grup kesebut.",
    cmd: ".tagall rapat jam 8",
    icon: Users,
  },
  {
    group: "Unduh Media",
    text: "Kirim link, langsung dapat filenya. Simpel.",
    cmd: ".ytmp3 https://youtu.be/...",
    icon: Download,
  },
  {
    group: "Proteksi Grup",
    text: "Buat grup yang sering kemasukan link spam. Link dari bukan admin langsung dihapus, nggak pakai drama.",
    cmd: ".antilink on",
    icon: Shield,
  },
];

const ecosystem = [
  {
    name: "Asuma API",
    text: "API yang sama yang dipakai Asuma sendiri. Kalau mau bikin bot atau aplikasi sendiri, silakan pakai.",
    href: "https://api.asuma.my.id",
    label: "api.asuma.my.id",
    icon: Terminal,
  },
  {
    name: "Dashboard",
    text: "Login pakai OTP, terus dashboard-mu ada di asuma.my.id/[username]. Nggak ribet.",
    href: "/login",
    label: "asuma.my.id/login",
    icon: Zap,
  },
  {
    name: "GitHub",
    text: "Kode dan proyek lain yang gue kerjain. Intip aja kalau penasaran.",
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

function DoubleCheck({ className = "" }: { className?: string }) {
  return (
    <svg
      width="16"
      height="10"
      viewBox="0 0 18 11"
      fill="none"
      aria-hidden
      className={className}
    >
      <path
        d="M1 6.5 4.5 10 11 1.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 6.5 11 10 17.5 1.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(-1.5 0)"
      />
    </svg>
  );
}

function Logo() {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${focus}`}>
      <Image
        src="/icons/android-chrome-192x192.png"
        alt="Logo Asuma"
        width={32}
        height={32}
        className="h-8 w-8 rounded-lg ring-1 ring-[var(--border)]"
      />
      <span className="text-[15px] font-semibold tracking-tight text-[var(--text)]">Asuma</span>
    </Link>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]">
      <nav className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex h-16 items-center justify-between">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm text-[var(--muted)] underline-offset-8 transition-colors hover:text-[var(--text)] hover:underline hover:decoration-[#2563EB] hover:decoration-2 ${focus}`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/login"
              className={`ml-2 inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] ${focus}`}
            >
              Mulai pakai
              <ArrowRight size={15} />
            </Link>
            <ThemeToggle />
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
            onClick={() => setOpen(!open)}
            className={`flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text)] transition-colors hover:bg-[var(--surface)] md:hidden ${focus}`}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="space-y-1 border-t border-[var(--border)] py-4 md:hidden">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-2.5 text-[15px] text-[var(--text)] transition-colors hover:bg-[var(--surface)]"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-3 text-sm font-medium text-white"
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

/* ------------------------------------------------------------------ */
/* Demo perintah: chips di kolom teks menggerakkan preview chat.       */
/* ------------------------------------------------------------------ */

type DemoId = "menu" | "ai" | "tagall" | "ytmp3" | "antilink";

const demoCommands: { id: DemoId; chip: string; sent: string }[] = [
  { id: "menu", chip: ".menu", sent: ".menu" },
  { id: "ai", chip: ".ai", sent: ".ai buatkan caption jualan kopi" },
  { id: "tagall", chip: ".tagall", sent: ".tagall rapat jam 8" },
  { id: "ytmp3", chip: ".ytmp3", sent: ".ytmp3 https://youtu.be/..." },
  { id: "antilink", chip: ".antilink", sent: ".antilink on" },
];

function DemoReply({ id }: { id: DemoId }) {
  if (id === "menu") {
    const rows: [string, string][] = [
      [".ai", "tanya asisten"],
      [".grup", "kelola grup"],
      [".unduh", "ambil media"],
      [".game", "main bareng"],
    ];
    return (
      <>
        <p className="font-medium">Halo, ini menu Asuma. Mau coba yang mana?</p>
        <ul className={`mt-2.5 space-y-1.5 text-[13px] ${mono}`}>
          {rows.map(([cmd, desc]) => (
            <li key={cmd} className="flex gap-3">
              <span className="w-16 shrink-0 text-[var(--accent-text)]">{cmd}</span>
              <span className="text-[var(--muted)]">{desc}</span>
            </li>
          ))}
        </ul>
        <p className={`mt-3 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--muted)] ${mono}`}>
          100+ perintah lainnya
        </p>
      </>
    );
  }
  if (id === "ai") {
    return (
      <p>
        Ngopi dulu, urusan belakangan. Sangrai segar tiap pagi, seduh pelan-pelan.
        Yang mau pesan, langsung chat aja.
      </p>
    );
  }
  if (id === "tagall") {
    return (
      <>
        <p className="font-medium">Rapat jam 8 malam ini, jangan telat.</p>
        <p className="mt-1.5 text-[var(--muted)]">
          Semua anggota grup sudah kesebut. Yang nggak bisa ikut, ngomong sekarang.
        </p>
      </>
    );
  }
  if (id === "ytmp3") {
    return (
      <>
        <p>Nih, audionya. Tinggal unduh.</p>
        <div className="mt-3 flex items-center gap-3 border border-[var(--border)] bg-[var(--bg)] px-3.5 py-3">
          <Download size={18} className="shrink-0 text-[var(--accent-text)]" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-medium">audio.mp3</p>
            <p className={`mt-0.5 text-xs text-[var(--muted)] ${mono}`}>MP3 · 320 kbps</p>
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <p className="font-medium">Antilink nyala buat grup ini.</p>
      <p className="mt-1.5 text-[var(--muted)]">
        Link dari bukan admin bakal langsung dihapus. Mau matiin, tinggal{" "}
        <span className={`text-[var(--accent-text)] ${mono}`}>.antilink off</span>.
      </p>
    </>
  );
}

function ChatPreview({ active, typing }: { active: DemoId; typing: boolean }) {
  const sent = demoCommands.find((c) => c.id === active)?.sent ?? ".menu";

  return (
    <div className="border border-[var(--border)] bg-[var(--surface)]">
      {/* Header chat */}
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-3.5">
        <Image
          src="/icons/android-chrome-192x192.png"
          alt="Logo Asuma"
          width={36}
          height={36}
          className="h-9 w-9 rounded-full ring-1 ring-[var(--border)]"
        />
        <div className="leading-tight">
          <p className="text-sm font-medium text-[var(--text)]">Asuma</p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">online</p>
        </div>
        <p className={`ml-auto hidden text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] sm:block ${mono}`}>
          demo
        </p>
      </div>

      {/* Isi chat, tinggi tetap supaya layout tidak lompat saat ganti perintah */}
      <div className="flex h-[340px] flex-col px-5 py-6 text-sm sm:h-[360px]" aria-live="polite">
        <div key={`sent-${active}`} className="chat-msg flex justify-end">
          <div className="max-w-[85%] rounded-lg rounded-tr-none bg-[#2563EB] px-4 pb-2 pt-2.5 text-white">
            <p className={`break-words font-medium ${mono}`}>{sent}</p>
            <p className="mt-1 flex items-center justify-end gap-1.5 text-[11px] text-white/70">
              19.42
              <DoubleCheck className="text-[#A8C9F7]" />
            </p>
          </div>
        </div>

        {typing ? (
          <div className="mt-4 flex justify-start" aria-hidden>
            <div className="flex items-center gap-1.5 rounded-lg rounded-tl-none border border-[var(--border)] bg-[var(--bg)] px-4 py-3.5">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[var(--muted)]" />
              <span
                className="typing-dot h-1.5 w-1.5 rounded-full bg-[var(--muted)]"
                style={{ animationDelay: "0.15s" }}
              />
              <span
                className="typing-dot h-1.5 w-1.5 rounded-full bg-[var(--muted)]"
                style={{ animationDelay: "0.3s" }}
              />
            </div>
          </div>
        ) : (
          <div key={`reply-${active}`} className="chat-msg mt-4 flex justify-start">
            <div className="max-w-[88%] rounded-lg rounded-tl-none border border-[var(--border)] bg-[var(--bg)] px-4 pb-2.5 pt-3 leading-6 text-[var(--text)]">
              <DemoReply id={active} />
              <p className="mt-2 text-right text-[11px] text-[var(--muted)]">19.42</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Hero() {
  const [active, setActive] = useState<DemoId>("menu");
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Simulasi awal: .menu terkirim, bot mengetik, lalu membalas.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setTyping(true);
    timer.current = setTimeout(() => setTyping(false), 1100);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const runCommand = (id: DemoId) => {
    if (id === active && !typing) return;
    setActive(id);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyping(false);
      return;
    }
    setTyping(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setTyping(false), 750);
  };

  return (
    <section className="border-b border-[var(--border)]">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid gap-14 pb-16 pt-16 md:pt-24 lg:grid-cols-12 lg:gap-10 lg:pb-24">
          {/* Kolom teks, rata kiri */}
          <div className="lg:col-span-7">
            <Reveal>
              <h1
                className={`text-[2.75rem] leading-[1.02] text-[var(--text)] sm:text-6xl lg:text-[4.35rem] ${display}`}
              >
                Bot WhatsApp yang
                <br />
                beneran dipakai
                <br />
                tiap hari, bukan
                <br />
                cuma <span className="text-[var(--accent-text)]">demo.</span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-7 max-w-lg text-pretty text-lg leading-8 text-[var(--muted)]">
                Asuma itu bot multi-device yang gue buat dan rawat sendiri. Ketik perintah
                titik di chat, dia bales. Udah, sesimpel itu.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className={`inline-flex items-center justify-center gap-2 rounded-md bg-[#2563EB] px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] ${focus}`}
                >
                  Coba di dashboard
                  <ArrowRight size={17} />
                </Link>
                <Link
                  href="/about"
                  className={`inline-flex items-center justify-center rounded-md border border-[var(--border)] px-7 py-3.5 text-[15px] font-medium text-[var(--text)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface)] ${focus}`}
                >
                  Tentang Asuma
                </Link>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-12 border-t border-[var(--border)] pt-5">
                <p className={`text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] ${mono}`}>
                  Coba perintah
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {demoCommands.map((cmd) => {
                    const isActive = cmd.id === active;
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => runCommand(cmd.id)}
                        className={`rounded-md border px-3.5 py-2 text-[13px] transition-colors ${mono} ${focus} ${
                          isActive
                            ? "border-[#2563EB] bg-[#2563EB] font-semibold text-white"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                        }`}
                      >
                        {cmd.chip}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3.5 text-[13px] text-[var(--muted)]">
                  Klik aja perintahnya, lihat sendiri balasannya di sebelah.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Kolom chat, offset ke bawah dan menembus garis bawah section di desktop */}
          <div className="lg:col-span-5 lg:-mb-24 lg:pt-28">
            <Reveal delay={200}>
              <ChatPreview active={active} typing={typing} />
              <p className={`mt-4 hidden text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] lg:block ${mono}`}>
                Fig. 01 — simulasi perintah
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({
  index,
  label,
  title,
  text,
}: {
  index: string;
  label: string;
  title: string;
  text: string;
}) {
  return (
    <Reveal>
      <div className="grid gap-6 md:grid-cols-12">
        <p className={`text-[13px] text-[var(--muted)] md:col-span-3 ${mono}`}>
          <span className="text-[var(--accent-text)]">{index}</span>
          <span className="mx-2 text-[var(--border)]">/</span>
          <span className="uppercase tracking-[0.16em]">{label}</span>
        </p>
        <div className="md:col-span-9">
          <h2 className={`max-w-2xl text-balance text-4xl leading-[1.08] text-[var(--text)] md:text-5xl ${display}`}>
            {title}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--muted)]">{text}</p>
        </div>
      </div>
    </Reveal>
  );
}

export default function Home() {
  return (
    <main
      className={`${archivo.variable} ${figtree.variable} ${jetbrains.variable} ${sans} min-h-screen bg-[var(--bg)] text-white antialiased selection:bg-[#2563EB] selection:text-white`}
    >
      <style>{`
        @keyframes chat-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .chat-msg { animation: chat-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes typing-dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.4; } 30% { transform: translateY(-3px); opacity: 1; } }
        .typing-dot { animation: typing-dot 1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .chat-msg { animation: none; }
          .typing-dot { animation: none; }
        }
      `}</style>

      <Navbar />
      <Hero />

      {/* Fitur: daftar editorial berbaris, bukan card */}
      <section id="fitur" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-24 md:px-8 md:pb-28 md:pt-36">
          <SectionHeading
            index="01"
            label="Fitur"
            title="Yang paling sering dipakai"
            text="Semuanya lewat perintah titik. Ini yang paling sering kepakai, sisanya ada di .menu."
          />

          <div className="mt-14 border-t border-[var(--border)]">
            {commands.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.group} delay={index * 60}>
                  <article className="group grid gap-4 border-b border-[var(--border)] py-8 transition-colors hover:bg-[var(--surface)] md:grid-cols-12 md:items-baseline md:gap-6 md:px-4">
                    <p className={`text-[13px] text-[var(--muted)] md:col-span-1 ${mono}`}>
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="flex items-center gap-3 text-xl font-semibold tracking-tight text-[var(--text)] md:col-span-3">
                      <Icon size={19} className="shrink-0 text-[var(--accent-text)]" />
                      {item.group}
                    </h3>
                    <p className="max-w-md text-[15px] leading-7 text-[var(--muted)] md:col-span-5">
                      {item.text}
                    </p>
                    <p className={`text-[13px] text-[var(--accent-text)] md:col-span-3 md:text-right ${mono}`}>
                      {item.cmd}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ekosistem: baris tautan editorial */}
      <section className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            index="02"
            label="Ekosistem"
            title="Di luar bot, ada ini juga"
            text="Backend-nya sekalian gue buka. API, dashboard, sama GitHub-nya bisa kamu pakai juga."
          />

          <div className="mt-14 border-t border-[var(--border)]">
            {ecosystem.map((item, index) => {
              const Icon = item.icon;
              const external = item.href.startsWith("http");
              const row = (
                <>
                  <p className={`text-[13px] text-[var(--muted)] md:col-span-1 ${mono}`}>
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="flex items-center gap-3 text-xl font-semibold tracking-tight text-[var(--text)] md:col-span-3">
                    <Icon size={19} className="shrink-0 text-[var(--accent-text)]" />
                    {item.name}
                  </h3>
                  <p className="max-w-md text-[15px] leading-7 text-[var(--muted)] md:col-span-5">
                    {item.text}
                  </p>
                  <p
                    className={`flex items-center gap-2 text-[13px] text-[var(--muted)] transition-colors group-hover:text-[var(--text)] md:col-span-3 md:justify-end ${mono}`}
                  >
                    {item.label}
                    <ArrowUpRight
                      size={15}
                      className="text-[var(--accent-text)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                    />
                  </p>
                </>
              );
              const className = `group grid gap-4 border-b border-[var(--border)] py-8 transition-colors hover:bg-[var(--surface)] md:grid-cols-12 md:items-baseline md:gap-6 md:px-4 ${focus}`;
              return (
                <Reveal key={item.name} delay={index * 60}>
                  {external ? (
                    <a href={item.href} target="_blank" rel="noreferrer" className={className}>
                      {row}
                    </a>
                  ) : (
                    <Link href={item.href} className={className}>
                      {row}
                    </Link>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tentang pembuat: baris editorial, bukan card besar */}
      <section className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
          <Reveal>
            <div className="grid gap-8 md:grid-cols-12">
              <p className={`text-[13px] text-[var(--muted)] md:col-span-3 ${mono}`}>
                <span className="text-[var(--accent-text)]">03</span>
                <span className="mx-2 text-[var(--border)]">/</span>
                <span className="uppercase tracking-[0.16em]">Pembuat</span>
              </p>
              <div className="md:col-span-9">
                <div className="flex items-start gap-5">
                  <span
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg rounded-bl-none border border-[var(--border)] bg-[var(--surface)] text-2xl text-[var(--accent-text)] ${display}`}
                  >
                    D
                  </span>
                  <div>
                    <h2 className="text-3xl font-semibold tracking-tight text-[var(--text)] md:text-4xl">
                      Dibuat sendirian oleh Ditss
                    </h2>
                    <p className="mt-4 max-w-xl text-base leading-7 text-[var(--muted)]">
                      Asuma dibuat dan dirawat sendirian dari nol — bot-nya, backend-nya,
                      sampe website ini. Nggak ada tim besar. Cuma satu orang yang nerusin aja.
                      Awalnya buat kebutuhan sendiri, lama-lama kepakai juga sama orang lain.
                      Kalau ada yang error, ya gue juga yang benerin.
                    </p>
                    <a
                      href="https://github.com/asuma-labs"
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-[var(--accent-text)] underline-offset-8 transition-colors hover:text-[#A8C9F7] hover:underline ${focus}`}
                    >
                      <Github size={17} />
                      github.com/asuma-labs
                      <ArrowUpRight size={15} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA: rata kiri, tanpa card dan glow */}
      <section className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <div className="grid gap-10 md:grid-cols-12 md:items-end">
              <div className="md:col-span-8">
                <p className={`text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] ${mono}`}>
                  Nggak usah mikir lama
                </p>
                <h2
                  className={`mt-5 max-w-xl text-balance text-4xl leading-[1.08] text-[var(--text)] md:text-5xl ${display}`}
                >
                  Coba aja dulu. Gratis.
                </h2>
                <p className="mt-5 max-w-md text-base leading-7 text-[var(--muted)]">
                  Pasang di grup, lihat sendiri. Kalau nggak cocok, tinggal keluarin lagi.
                  Nggak ada yang maksa.
                </p>
              </div>
              <div className="md:col-span-4 md:justify-self-end">
                <Link
                  href="/login"
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-8 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] sm:w-auto ${focus}`}
                >
                  Langsung coba
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <div className="flex flex-col justify-between gap-12 md:flex-row">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                Bot WhatsApp buat grup, unduhan, dan ngobrol. Dibuat sendirian, masih online.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
              <div>
                <h4 className={`mb-4 text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] ${mono}`}>
                  Platform
                </h4>
                <div className="space-y-3 text-sm text-[var(--muted)]">
                  <Link className="block transition-colors hover:text-[var(--text)]" href="/">
                    Beranda
                  </Link>
                  <Link className="block transition-colors hover:text-[var(--text)]" href="/about">
                    Tentang
                  </Link>
                  <Link
                    className="block transition-colors hover:text-[var(--text)]"
                    href="/login"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
              <div>
                <h4 className={`mb-4 text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] ${mono}`}>
                  Komunitas
                </h4>
                <div className="space-y-3 text-sm text-[var(--muted)]">
                  <a
                    className="block transition-colors hover:text-[var(--text)]"
                    href="https://github.com/asuma-labs"
                  >
                    GitHub
                  </a>
                  <a
                    className="block transition-colors hover:text-[var(--text)]"
                    href="https://tiktok.com/@asuma.id"
                  >
                    TikTok
                  </a>
                  <a
                    className="block transition-colors hover:text-[var(--text)]"
                    href="https://asuma.my.id"
                  >
                    Website
                  </a>
                </div>
              </div>
              <div>
                <h4 className={`mb-4 text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] ${mono}`}>
                  Sumber daya
                </h4>
                <div className="space-y-3 text-sm text-[var(--muted)]">
                  <a
                    className="block transition-colors hover:text-[var(--text)]"
                    href="https://api.asuma.my.id"
                  >
                    API
                  </a>
                  <a
                    className="block transition-colors hover:text-[var(--text)]"
                    href="https://github.com/asuma-labs"
                  >
                    Panduan
                  </a>
                  <Link className="block transition-colors hover:text-[var(--text)]" href="/about">
                    Kontak
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-14 flex flex-col justify-between gap-3 border-t border-[var(--border)] pt-8 text-[13px] text-[var(--muted)] sm:flex-row">
            <p>© {new Date().getFullYear()} Asuma.</p>
            <p className={mono}>dibuat oleh Ditss</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
