import Link from 'next/link';
import { PublicLogo } from '@/components/PublicHeader';

const mono = 'font-[family-name:var(--font-jetbrains)]';
const linkClass = 'block transition-colors hover:text-[var(--text)]';

/*
  Footer publik bersama. Varian full untuk landing dan halaman publik,
  varian mini untuk halaman legal. Isi tautan sama seperti footer
  landing sebelumnya, label Login dan Register dipertahankan.
*/
export function PublicFooter({ variant = 'full' }: { variant?: 'full' | 'mini' }) {
  if (variant === 'mini') {
    return (
      <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-8 text-[13px] text-[var(--muted)] sm:flex-row">
        <p>© 2026 Asuma. All rights reserved.</p>
        <p className={mono}>asuma.my.id</p>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--border)]">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div className="max-w-xs">
            <PublicLogo />
            <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
              Bot WhatsApp untuk grup dan chat harian: downloader media, game, chat antar
              pengguna, dashboard, dan simulator trading untuk belajar.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
            <div>
              <h4 className="mb-4 text-sm font-bold text-[var(--text)]">Platform</h4>
              <div className="space-y-3 text-sm text-[var(--muted)]">
                <Link className={linkClass} href="/">
                  Beranda
                </Link>
                <Link className={linkClass} href="/about">
                  Tentang
                </Link>
                <Link className={linkClass} href="/login">
                  Login
                </Link>
                <Link className={linkClass} href="/register">
                  Register
                </Link>
                <Link className={linkClass} href="/trading">
                  Trading
                </Link>
                <Link className={linkClass} href="/status">
                  Status
                </Link>
                <Link className={linkClass} href="/contact">
                  Kontak
                </Link>
              </div>
            </div>
            <div>
              <h4 className="mb-4 text-sm font-bold text-[var(--text)]">Komunitas</h4>
              <div className="space-y-3 text-sm text-[var(--muted)]">
                <a className={linkClass} href="https://github.com/asuma-labs">
                  GitHub
                </a>
                <a className={linkClass} href="https://tiktok.com/@asuma.id">
                  TikTok
                </a>
                <a className={linkClass} href="https://asuma.my.id">
                  Website
                </a>
              </div>
            </div>
            <div>
              <h4 className="mb-4 text-sm font-bold text-[var(--text)]">Sumber daya</h4>
              <div className="space-y-3 text-sm text-[var(--muted)]">
                <a className={linkClass} href="https://api.asuma.my.id">
                  API
                </a>
                <a className={linkClass} href="https://github.com/asuma-labs">
                  Panduan
                </a>
                <Link className={linkClass} href="/syarat">
                  Syarat &amp; Ketentuan
                </Link>
                <Link className={linkClass} href="/privasi">
                  Kebijakan Privasi
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-[var(--border)] pt-8 text-[13px] text-[var(--muted)] sm:flex-row">
          <p>© 2026 Asuma. All rights reserved.</p>
          <p className={mono}>asuma.my.id</p>
        </div>
      </div>
    </footer>
  );
}
