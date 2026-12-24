import Link from 'next/link';
import {
  DisplayTitle,
  IndexRow,
  MetaLine,
  PublicShell,
  focusRing,
} from '@/components/PublicEditorial';

const surfaces = [
  {
    name: 'WhatsApp',
    detail: 'Perintah titik di chat pribadi dan grup, termasuk moderasi dan game.',
    meta: '.menu',
  },
  {
    name: 'Dashboard web',
    detail: 'Profil, chat antar pengguna, dan pengaturan akun dalam satu tempat.',
    meta: 'asuma.my.id',
  },
  {
    name: 'Simulator trading',
    detail: 'Latihan membaca pasar dan mengelola saldo simulasi tanpa uang sungguhan.',
    meta: 'ASUMA/IDR',
  },
];

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <MetaLine>tentang / asuma</MetaLine>
          <DisplayTitle>
            Satu akun untuk chat, grup, dan <span className="text-[var(--accent-text)]">dashboard.</span>
          </DisplayTitle>
        </div>
        <div className="md:col-span-4 md:pt-24">
          <p className="text-lg leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
            Asuma adalah bot WhatsApp yang terhubung ke dashboard web. Moderasi grup, downloader
            media, game, dan chat antar pengguna berjalan dari akun yang sama.
          </p>
          <Link
            href="/register"
            className={`mt-6 inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--accent-strong)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong-hover)] ${focusRing}`}
          >
            Buat akun Asuma
          </Link>
        </div>
      </div>

      <div className="mt-20 md:mt-28">
        <IndexRow
          index="01"
          href="/about/asuma"
          title="Mengenal Asuma"
          description="Fitur bot WhatsApp untuk moderasi grup, utilitas media, game, dan kebutuhan chat harian."
          meta="produk"
        />
        <IndexRow
          index="02"
          href="/about/ditss"
          title="Founder: Ditss"
          description="Profil founder Asuma, dengan fokus pada aplikasi web, backend API, dan bot WhatsApp."
          meta="founder"
        />
        <div className="border-t border-[var(--border)]" />
      </div>

      <section aria-labelledby="permukaan" className="mt-20 grid gap-10 md:mt-28 md:grid-cols-12">
        <h2 id="permukaan" className="type-display text-3xl text-[var(--text)] md:col-span-4 md:text-4xl">
          Tiga permukaan, satu identitas
        </h2>
        <div className="md:col-span-8">
          {surfaces.map((surface) => (
            <div
              key={surface.name}
              className="grid gap-2 border-t border-[var(--border)] py-6 sm:grid-cols-12 sm:gap-6"
            >
              <h3 className="font-semibold text-[var(--text)] sm:col-span-3">{surface.name}</h3>
              <p className="leading-relaxed text-[var(--muted)] sm:col-span-6">{surface.detail}</p>
              <p className="type-meta text-[var(--accent-text)] sm:col-span-3 sm:text-right">
                {surface.meta}
              </p>
            </div>
          ))}
          <div className="border-t border-[var(--border)]" />
        </div>
      </section>
    </PublicShell>
  );
}
