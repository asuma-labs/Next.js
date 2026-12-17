'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Archivo, Figtree, JetBrains_Mono } from 'next/font/google';
import { Menu, X, ArrowUpRight, Github } from 'lucide-react';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });
const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });

const display = "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight leading-[1.02] [font-stretch:115%]";
const mono = 'font-[family-name:var(--font-jetbrains)]';
const piece = '[clip-path:polygon(50%_0,93%_16%,100%_100%,0_100%,7%_16%)]';
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2740C9]';

const links = [
  { name: 'Beranda', href: '/' },
  { name: 'Fitur', href: '#fitur' },
  { name: 'Tentang', href: '/about' },
  { name: 'Dokumentasi', href: '/docs' },
];

const commands = [
  {
    group: 'Asisten AI',
    text: 'Tanya apa saja, minta dibuatkan caption, ringkasan, atau terjemahan tanpa keluar dari WhatsApp.',
    cmd: '.ai buatkan caption jualan kopi',
  },
  {
    group: 'Kelola grup',
    text: 'Sebut semua anggota, keluarkan anggota, dan atur siapa yang boleh bicara dari satu perintah.',
    cmd: '.tagall rapat jam 8',
  },
  {
    group: 'Unduh media',
    text: 'Kirim tautan video atau lagu, bot membalas dengan filenya.',
    cmd: '.ytmp3 https://youtu.be/...',
  },
  {
    group: 'Proteksi grup',
    text: 'Blokir tautan dan spam sebelum merusak obrolan grup.',
    cmd: '.antilink on',
  },
  {
    group: 'Permainan',
    text: 'Tebak gambar dan kuis ringan untuk dimainkan bareng satu grup.',
    cmd: '.tebakgambar',
  },
];

const ecosystem = [
  {
    name: 'Asuma API',
    text: 'REST API gratis untuk dipakai di bot atau aplikasimu sendiri.',
    href: 'https://api.asuma.my.id',
    label: 'api.asuma.my.id',
  },
  {
    name: 'Dashboard',
    text: 'Panel untuk memantau dan mengatur bot dari browser.',
    href: 'https://db.asuma.my.id',
    label: 'db.asuma.my.id',
  },
  {
    name: 'Dokumentasi',
    text: 'Daftar perintah dan panduan pemasangan.',
    href: '/docs',
    label: '/docs',
  },
];

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-3 ${focus}`}>
      <span className={`flex h-10 w-9 items-end justify-center bg-[#F4B400] pb-1.5 text-lg text-[#1F2430] ${piece} ${display}`}>
        A
      </span>
      <span className={`text-xl ${display} ${dark ? 'text-[#E6E4DD]' : 'text-[#1F2430]'}`}>Asuma</span>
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
                className={`text-sm font-medium text-[#1F2430] underline-offset-8 hover:underline hover:decoration-[#F4B400] hover:decoration-4 ${focus}`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/docs"
              className={`border-2 border-[#1F2430] bg-[#F4B400] px-5 py-2 text-sm font-bold text-[#1F2430] shadow-[3px_3px_0_#1F2430] transition-shadow hover:shadow-[1px_1px_0_#1F2430] ${focus}`}
            >
              Mulai pakai
            </Link>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className={`flex h-10 w-10 items-center justify-center border-2 border-[#1F2430] text-[#1F2430] md:hidden ${focus}`}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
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
              href="/docs"
              onClick={() => setOpen(false)}
              className="mt-2 block border-2 border-[#1F2430] bg-[#F4B400] px-4 py-3 text-center text-sm font-bold text-[#1F2430]"
            >
              Mulai pakai
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

function ChatPreview() {
  const rise = 'motion-safe:animate-[rise_0.5s_ease-out_both]';

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div className="border-2 border-[#1F2430] bg-[#1F2430] shadow-[8px_8px_0_#F4B400]">
        <div className="flex items-center gap-3 border-b border-[#E6E4DD]/20 px-4 py-3">
          <span className={`flex h-9 w-8 items-end justify-center bg-[#F4B400] pb-1 text-sm text-[#1F2430] ${piece} ${display}`}>
            A
          </span>
          <div>
            <p className="text-sm font-bold text-[#E6E4DD]">Asuma</p>
            <p className="text-xs text-[#E6E4DD]/60">bot aktif</p>
          </div>
        </div>

        <div className="space-y-4 px-4 py-6 text-sm">
          <div className={`flex justify-end ${rise}`} style={{ animationDelay: '0.3s' }}>
            <p className={`max-w-[80%] bg-[#F4B400] px-4 py-2.5 text-[#1F2430] ${mono}`}>.menu</p>
          </div>

          <div className={`flex justify-start ${rise}`} style={{ animationDelay: '1s' }}>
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

          <div className={`flex justify-end ${rise}`} style={{ animationDelay: '1.9s' }}>
            <p className={`max-w-[80%] bg-[#F4B400] px-4 py-2.5 text-[#1F2430] ${mono}`}>.ai ringkas catatan rapat</p>
          </div>

          <div className={`flex justify-start ${rise}`} style={{ animationDelay: '2.6s' }}>
            <p className="max-w-[88%] bg-[#E6E4DD] px-4 py-3 text-[#1F2430]">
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
      className={`${archivo.variable} ${figtree.variable} ${jetbrains.variable} min-h-screen bg-[#E6E4DD] font-[family-name:var(--font-figtree)] text-[#1F2430] selection:bg-[#F4B400]`}
    >
      <style>{`@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>

      <Navbar />

      <section className="mx-auto max-w-6xl px-5 pb-24 pt-16 md:px-8 md:pb-32 md:pt-24">
        <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className={`text-5xl sm:text-6xl lg:text-7xl ${display}`}>
              Satu bot untuk mengurus grup, unduhan, dan obrolan AI.
            </h1>

            <p className="mt-8 max-w-[34rem] text-lg leading-8 text-[#4A4F5C]">
              Asuma adalah bot WhatsApp multi device. Ketik perintah di chat biasa, hasilnya langsung dibalas tanpa pasang aplikasi tambahan.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/docs"
                className={`inline-flex items-center justify-center gap-2 border-2 border-[#1F2430] bg-[#F4B400] px-7 py-4 text-base font-bold shadow-[4px_4px_0_#1F2430] transition-shadow hover:shadow-[1px_1px_0_#1F2430] ${focus}`}
              >
                Baca dokumentasi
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
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className={`text-4xl md:text-5xl ${display}`}>Apa yang bisa dilakukan Asuma</h2>
              <p className="mt-6 max-w-sm text-base leading-7 text-[#4A4F5C]">
                Semua fitur dipanggil lewat perintah berawalan titik. Contoh di samping bisa langsung dicoba di chat.
              </p>
            </div>

            <dl className="border-t-2 border-[#1F2430]">
              {commands.map((item) => (
                <div
                  key={item.group}
                  className="grid gap-3 border-b-2 border-[#1F2430] py-7 sm:grid-cols-[11rem_1fr]"
                >
                  <dt className={`text-xl ${display}`}>{item.group}</dt>
                  <dd>
                    <p className="text-base leading-7 text-[#4A4F5C]">{item.text}</p>
                    <code className={`mt-3 inline-block bg-[#1F2430] px-3 py-1.5 text-sm text-[#F4B400] ${mono}`}>
                      {item.cmd}
                    </code>
                  </dd>
                </div>
              ))}
            </dl>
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
            const external = item.href.startsWith('http');
            const className = `group flex h-full flex-col justify-between border-2 border-[#1F2430] bg-[#F3F2EE] p-7 hover:bg-[#F4B400] ${focus}`;
            const body = (
              <>
                <div>
                  <h3 className={`text-2xl ${display}`}>{item.name}</h3>
                  <p className="mt-3 text-base leading-7 text-[#4A4F5C] group-hover:text-[#1F2430]">{item.text}</p>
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
        <div className="grid items-center gap-10 border-2 border-[#1F2430] bg-[#F3F2EE] p-8 md:grid-cols-[auto_1fr] md:p-12">
          <span className={`flex h-28 w-24 items-end justify-center bg-[#1F2430] pb-3 text-5xl text-[#F4B400] ${piece} ${display}`}>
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
              className={`mt-6 inline-flex items-center gap-2 text-base font-bold text-[#2740C9] underline underline-offset-4 ${focus}`}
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
            href="/docs"
            className={`inline-flex items-center gap-2 border-2 border-[#F4B400] bg-[#F4B400] px-8 py-4 text-base font-bold text-[#1F2430] shadow-[4px_4px_0_#E6E4DD] transition-shadow hover:shadow-[1px_1px_0_#E6E4DD] ${focus}`}
          >
            Buka dokumentasi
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
                  <Link className="block hover:text-[#F4B400]" href="/">Beranda</Link>
                  <Link className="block hover:text-[#F4B400]" href="/about">Tentang</Link>
                  <Link className="block hover:text-[#F4B400]" href="/docs">Dokumentasi</Link>
                </div>
              </div>

              <div>
                <h4 className={`mb-4 text-sm ${display}`}>Komunitas</h4>
                <div className="space-y-3 text-sm text-[#E6E4DD]/60">
                  <a className="block hover:text-[#F4B400]" href="https://github.com/asuma-labs">GitHub</a>
                  <a className="block hover:text-[#F4B400]" href="https://tiktok.com/@asuma.id">TikTok</a>
                  <a className="block hover:text-[#F4B400]" href="https://asuma.my.id">Website</a>
                </div>
              </div>

              <div>
                <h4 className={`mb-4 text-sm ${display}`}>Sumber daya</h4>
                <div className="space-y-3 text-sm text-[#E6E4DD]/60">
                  <a className="block hover:text-[#F4B400]" href="https://api.asuma.my.id">API</a>
                  <Link className="block hover:text-[#F4B400]" href="/docs">Panduan</Link>
                  <Link className="block hover:text-[#F4B400]" href="/about">Kontak</Link>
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
