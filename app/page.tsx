"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Archivo, Figtree, JetBrains_Mono } from "next/font/google";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Github,
  MessageSquare,
  Shield,
  Terminal,
  Users,
  Zap,
} from "lucide-react";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

// Brand Asuma: charcoal gelap, satu biru royal jenuh dipakai berani untuk aksi
// dan kata kunci, kartu radius besar, tombol pill. Mono hanya untuk perintah.
const sans = "font-[family-name:var(--font-figtree)]";
const display = "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]";

const commands = [
  {
    group: "Asisten AI",
    text: "Membantu membuat caption, meringkas teks, dan menjawab pertanyaan langsung dari chat.",
    cmd: ".ai buatkan caption jualan kopi",
    icon: MessageSquare,
  },
  {
    group: "Kelola Grup",
    text: "Sebut semua anggota grup dalam satu perintah untuk pengumuman dan pengingat.",
    cmd: ".tagall rapat jam 8",
    icon: Users,
  },
  {
    group: "Unduh Media",
    text: "Kirim tautan media dan terima berkasnya langsung di chat.",
    cmd: ".ytmp3 https://youtu.be/...",
    icon: Download,
  },
  {
    group: "Proteksi Grup",
    text: "Hapus tautan spam dari bukan admin secara otomatis agar grup tetap tertib.",
    cmd: ".antilink on",
    icon: Shield,
  },
];

const ecosystem = [
  {
    name: "Asuma API",
    text: "Status API publik dapat diperiksa kapan pun. Akses API untuk pihak luar belum tersedia.",
    href: "https://api.asuma.my.id",
    label: "api.asuma.my.id",
    icon: Terminal,
  },
  {
    name: "Dashboard",
    text: "Masuk dengan OTP dan kelola akun melalui dashboard di asuma.my.id/[username].",
    href: "/login",
    label: "asuma.my.id/login",
    icon: Zap,
  },
  {
    name: "GitHub",
    text: "Repositori publik Asuma untuk melihat kode dan proyek terkait.",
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
        <p className="font-medium">Halo, ini menu Asuma. Silakan pilih perintah yang ingin dicoba.</p>
        <ul className={`mt-2.5 space-y-1.5 text-[13px] ${mono}`}>
          {rows.map(([cmd, desc]) => (
            <li key={cmd} className="flex gap-3">
              <span className="w-16 shrink-0 text-[var(--accent-text)]">{cmd}</span>
              <span className="text-[var(--muted)]">{desc}</span>
            </li>
          ))}
        </ul>
        <p className={`mt-3 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--muted)] ${mono}`}>
          dan perintah lainnya
        </p>
      </>
    );
  }
  if (id === "ai") {
    return (
      <p>
        Ngopi dulu, urusan belakangan. Sangrai segar tiap pagi, diseduh dengan tenang.
        Untuk pemesanan, silakan hubungi kami.
      </p>
    );
  }
  if (id === "tagall") {
    return (
      <>
        <p className="font-medium">Rapat jam 8 malam ini, jangan telat.</p>
        <p className="mt-1.5 text-[var(--muted)]">
          Semua anggota grup sudah disebutkan. Silakan konfirmasi jika berhalangan hadir.
        </p>
      </>
    );
  }
  if (id === "ytmp3") {
    return (
      <>
        <p>Audio selesai diunduh. Silakan simpan berkasnya.</p>
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3">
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
      <p className="font-medium">Antilink aktif untuk grup ini.</p>
      <p className="mt-1.5 text-[var(--muted)]">
        Tautan dari bukan admin akan dihapus secara otomatis. Untuk menonaktifkan, gunakan{" "}
        <span className={`text-[var(--accent-text)] ${mono}`}>.antilink off</span>.
      </p>
    </>
  );
}

function ChatPreview({ active, typing }: { active: DemoId; typing: boolean }) {
  const sent = demoCommands.find((c) => c.id === active)?.sent ?? ".menu";

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lift)]">
      {/* Header chat */}
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
        <Image
          src="/icons/android-chrome-192x192.png"
          alt="Logo Asuma"
          width={36}
          height={36}
          className="h-9 w-9 rounded-full ring-1 ring-[var(--border)]"
        />
        <div className="leading-tight">
          <p className="text-sm font-semibold text-[var(--text)]">Asuma</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--muted)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            online
          </p>
        </div>
      </div>

      {/* Isi chat, tinggi tetap supaya layout tidak lompat saat ganti perintah */}
      <div className="flex h-[340px] flex-col px-5 py-6 text-sm sm:h-[360px]" aria-live="polite">
        <div key={`sent-${active}`} className="chat-msg flex justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-[var(--accent-solid)] px-4 pb-2 pt-2.5 text-white">
            <p className={`break-words font-medium ${mono}`}>{sent}</p>
            <p className="mt-1 flex items-center justify-end gap-1.5 text-[11px] text-white/70">
              19.42
              <DoubleCheck className="text-[#A8C9F7]" />
            </p>
          </div>
        </div>

        {typing ? (
          <div className="mt-4 flex justify-start" aria-hidden>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-[var(--border)] bg-[var(--surface-hover)] px-4 py-3.5">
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
            <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-[var(--border)] bg-[var(--surface-hover)] px-4 pb-2.5 pt-3 leading-6 text-[var(--text)]">
              <DemoReply id={active} />
              <p className="mt-2 text-right text-[11px] text-[var(--muted)]">19.42</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Kartu melayang 3D: miring halus mengikuti pointer mouse, lapisan di
 * dalamnya (maskot, chip) terangkat lewat translateZ. Mati di sentuh,
 * layar kecil, dan reduced-motion; transform saja, tanpa layout thrash.
 */
function TiltStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.transition = "transform 120ms ease-out";
      el.style.transform = `rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg)`;
    });
  };

  const onLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.transition = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = "rotateX(0deg) rotateY(0deg)";
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <div className="[perspective:1100px]" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={stageRef} className="relative [transform-style:preserve-3d] will-change-transform">
        {children}
        {/* Chip perintah melayang di depan kartu */}
        <span
          aria-hidden
          className={`float-slow absolute -left-3 top-10 hidden rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[13px] font-medium text-[var(--accent-text)] shadow-[var(--shadow-lift)] [transform:translateZ(55px)] sm:block ${mono}`}
        >
          .antilink on
        </span>
        {/* Maskot Asuma melayang di sudut bawah, aset transparan 1200px */}
        <Image
          src="/icons/icon.webp"
          alt=""
          aria-hidden
          width={176}
          height={176}
          className="float-slow pointer-events-none absolute -bottom-10 -right-2 w-28 select-none drop-shadow-[0_24px_28px_rgb(37_99_235/0.35)] [transform:translateZ(70px)] sm:-right-6 sm:w-36"
          style={{ animationDelay: "1.2s" }}
        />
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
    <section className="relative overflow-hidden">
      {/* Satu momen glow biru di belakang hero, bukan dekorasi di semua section */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[54rem] max-w-none -translate-x-1/2 rounded-full bg-[var(--accent-solid)] opacity-[0.16] blur-[120px]"
      />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid gap-14 pb-20 pt-14 md:pt-20 lg:grid-cols-12 lg:gap-10 lg:pb-28">
          {/* Kolom teks, rata kiri */}
          <div className="lg:col-span-7">
            <Reveal>
              <h1
                className={`text-[2.75rem] leading-[1.02] text-[var(--text)] sm:text-6xl lg:text-[4.35rem] ${display}`}
              >
                Bot WhatsApp yang
                <br />
                <span className="text-[var(--accent-text)]">
                  membantu grup
                  <br />
                  lebih tertib,
                </span>{" "}
                chat
                <br />
                lebih praktis.
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-7 max-w-lg text-pretty text-lg leading-8 text-[var(--muted)]">
                Moderasi grup, downloader media, game, chat antar pengguna, dashboard, dan
                simulator trading untuk belajar, semua dalam satu akun Asuma. Ketik perintah
                titik di WhatsApp untuk memulai.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent-solid)] px-8 py-3.5 text-[15px] font-semibold text-white shadow-[0_16px_36px_-12px_rgb(37_99_235/0.7)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-solid-hover)] hover:shadow-[0_22px_44px_-14px_rgb(37_99_235/0.75)] active:translate-y-0 active:scale-[0.97] motion-reduce:hover:translate-y-0 ${focus}`}
                >
                  Mulai Sekarang
                  <ArrowRight size={17} />
                </Link>
                <Link
                  href="/about"
                  className={`inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-8 py-3.5 text-[15px] font-semibold text-[var(--text)] shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:shadow-[var(--shadow-lift)] active:translate-y-0 active:scale-[0.97] motion-reduce:hover:translate-y-0 ${focus}`}
                >
                  Tentang Asuma
                </Link>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-12">
                <p className="text-sm font-semibold text-[var(--text)]">Lihat Contoh Perintah</p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {demoCommands.map((cmd) => {
                    const isActive = cmd.id === active;
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => runCommand(cmd.id)}
                        className={`min-h-11 rounded-full border px-4 py-2.5 text-[13px] transition-colors ${mono} ${focus} ${
                          isActive
                            ? "border-[var(--accent-solid)] bg-[var(--accent-solid)] font-semibold text-white"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                        }`}
                      >
                        {cmd.chip}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3.5 text-[13px] text-[var(--muted)]">
                  Pilih perintah untuk melihat contoh balasannya.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Kolom chat, offset ke bawah dan menembus garis bawah section di desktop */}
          <div className="pb-10 lg:col-span-5 lg:pb-0 lg:pt-10">
            <Reveal delay={200}>
              <TiltStage>
                <ChatPreview active={active} typing={typing} />
              </TiltStage>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ title, text }: { title: ReactNode; text: string }) {
  return (
    <Reveal>
      <h2
        className={`max-w-2xl text-balance text-4xl leading-[1.08] text-[var(--text)] md:text-5xl ${display}`}
      >
        {title}
      </h2>
      <p className="mt-5 max-w-xl text-base leading-7 text-[var(--muted)]">{text}</p>
    </Reveal>
  );
}

function IconBox({ icon: Icon }: { icon: typeof MessageSquare }) {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-soft-text)]">
      <Icon size={22} aria-hidden />
    </span>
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
        /* Melayang pelan untuk lapisan 3D hero; gerak kecil, bukan bounce */
        @keyframes float-slow { 0%, 100% { translate: 0 0; } 50% { translate: 0 -9px; } }
        .float-slow { animation: float-slow 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .chat-msg { animation: none; }
          .typing-dot { animation: none; }
          .float-slow { animation: none; }
        }
      `}</style>

      <PublicHeader />
      <Hero />

      <section id="fitur" className="scroll-mt-28">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            title={
              <>
                Fitur <span className="text-[var(--accent-text)]">utama Asuma</span>
              </>
            }
            text="Semua fitur diakses melalui perintah titik. Daftar lengkap tersedia melalui .menu."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {commands.map((item, index) => (
              <Reveal key={item.group} delay={index * 60} className="h-full">
                <article className="flex h-full flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow-card)] transition duration-300 hover:-translate-y-1.5 hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0">
                  <IconBox icon={item.icon} />
                  <h3 className="mt-5 text-xl font-bold tracking-tight text-[var(--text)]">
                    {item.group}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[15px] leading-7 text-[var(--muted)]">
                    {item.text}
                  </p>
                  <p
                    className={`mt-6 w-fit max-w-full truncate rounded-full bg-[var(--accent-soft)] px-4 py-2 text-[13px] font-medium text-[var(--accent-soft-text)] ${mono}`}
                  >
                    {item.cmd}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
          <SectionHeading
            title={
              <>
                Satu ekosistem, <span className="text-[var(--accent-text)]">satu akun</span>
              </>
            }
            text="Dashboard, status API publik, dan repositori Asuma terhubung dalam satu pengalaman yang konsisten."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {ecosystem.map((item, index) => {
              const external = item.href.startsWith("http");
              const row = (
                <>
                  <span className="flex items-start justify-between gap-4">
                    <IconBox icon={item.icon} />
                    <ArrowUpRight
                      size={18}
                      aria-hidden
                      className="mt-1 shrink-0 text-[var(--accent-text)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                    />
                  </span>
                  <h3 className="mt-5 text-xl font-bold tracking-tight text-[var(--text)]">
                    {item.name}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[15px] leading-7 text-[var(--muted)]">
                    {item.text}
                  </p>
                  <p className={`mt-6 truncate text-[13px] font-medium text-[var(--accent-text)] ${mono}`}>
                    {item.label}
                  </p>
                </>
              );
              const className = `group flex h-full flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow-card)] transition duration-300 hover:-translate-y-1.5 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] hover:shadow-[var(--shadow-lift)] active:scale-[0.99] motion-reduce:hover:translate-y-0 ${focus}`;
              return (
                <Reveal key={item.name} delay={index * 60} className="h-full">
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

      <section>
        <div className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
          <Reveal>
            <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow-card)] sm:p-10">
              <div className="flex flex-col items-start gap-6 sm:flex-row">
                <span
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-[var(--accent-soft)] text-3xl text-[var(--accent-soft-text)] ${display}`}
                  aria-hidden
                >
                  A
                </span>
                <div>
                  <h2
                    className={`text-balance text-3xl leading-[1.1] text-[var(--text)] md:text-4xl ${display}`}
                  >
                    Satu akun untuk <span className="text-[var(--accent-text)]">bot dan web</span>
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
                    Asuma tersedia di WhatsApp dan web. Perintah grup, downloader media, game,
                    chat antar pengguna, profil, dan simulator trading untuk belajar terhubung
                    ke satu akun, sehingga aktivitas dapat dilanjutkan dari mana pun.
                  </p>
                  <a
                    href="https://github.com/asuma-labs"
                    target="_blank"
                    rel="noreferrer"
                    className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-[15px] font-semibold text-[var(--text)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] ${focus}`}
                  >
                    <Github size={17} aria-hidden />
                    github.com/asuma-labs
                    <ArrowUpRight size={15} aria-hidden />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-5 pb-24 md:px-8 md:pb-32">
          <Reveal>
            {/* Blok CTA biru solid radius besar seperti referensi; lingkaran
                kaca di sudut memberi kedalaman tanpa gradasi ungu-biru */}
            <div className="relative grid gap-10 overflow-hidden rounded-[2rem] bg-[var(--accent-solid)] p-7 shadow-[0_32px_64px_-28px_rgb(37_99_235/0.65)] sm:p-10 md:grid-cols-12 md:items-end md:p-12">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-white/10 blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-40 right-40 h-72 w-72 rounded-full border border-white/15"
              />
              <Image
                src="/icons/icon.webp"
                alt=""
                aria-hidden
                width={220}
                height={220}
                className="float-slow pointer-events-none absolute -bottom-6 right-6 hidden w-40 select-none drop-shadow-[0_28px_32px_rgb(0_0_0/0.35)] lg:block"
              />
              <div className="relative md:col-span-8">
                <h2
                  className={`max-w-xl text-balance text-4xl leading-[1.08] text-white md:text-5xl ${display}`}
                >
                  Mulai gunakan Asuma hari ini.
                </h2>
                <p className="mt-5 max-w-md text-base leading-7 text-white/85">
                  Buat akun, hubungkan grup, dan jelajahi fiturnya langsung dari WhatsApp
                  dan dashboard.
                </p>
              </div>
              <div className="relative flex flex-col gap-3 md:col-span-4 md:justify-self-end">
                <Link
                  href="/login"
                  className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#1D4ED8] shadow-[0_18px_36px_-14px_rgb(0_0_0/0.45)] transition hover:-translate-y-0.5 hover:bg-blue-50 active:translate-y-0 active:scale-[0.97] motion-reduce:hover:translate-y-0 sm:w-auto ${focus}`}
                >
                  Mulai Sekarang
                  <ArrowRight size={17} aria-hidden />
                </Link>
                <Link
                  href="/about"
                  className={`inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/45 px-8 py-3.5 text-[15px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0 active:scale-[0.97] motion-reduce:hover:translate-y-0 sm:w-auto ${focus}`}
                >
                  Tentang Asuma
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
