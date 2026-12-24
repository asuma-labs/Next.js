import Link from 'next/link';
import {
  DisplayTitle,
  MetaLine,
  NextRow,
  PublicShell,
  focusRing,
} from '@/components/PublicEditorial';

const features = [
  {
    index: '01',
    name: 'Perintah titik',
    detail: 'Respons otomatis terhadap perintah titik di chat pribadi dan grup.',
    meta: '.menu',
  },
  {
    index: '02',
    name: 'Moderasi grup',
    detail: 'Perlindungan anti-spam dan antilink untuk menjaga grup tetap tertib.',
    meta: '.antilink',
  },
  {
    index: '03',
    name: 'Utilitas media',
    detail: 'Pembuatan stiker, downloader media, dan pencarian informasi dari dalam chat.',
    meta: 'stiker / downloader',
  },
  {
    index: '04',
    name: 'Game',
    detail: 'Permainan interaktif seperti RPG dan Tebak Kata untuk anggota grup.',
    meta: 'rpg / tebak kata',
  },
  {
    index: '05',
    name: 'Dashboard dan trading',
    detail: 'Dashboard web dan simulator trading untuk belajar, terhubung ke satu akun Asuma.',
    meta: 'web / simulasi',
  },
];

export default function AboutAsumaPage() {
  return (
    <PublicShell>
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <MetaLine>tentang / produk</MetaLine>
          <DisplayTitle>
            Mengenal <span className="text-[var(--accent-text)]">Asuma</span>
          </DisplayTitle>
        </div>
        <p className="text-lg leading-relaxed text-[var(--muted)] [text-wrap:pretty] md:col-span-4 md:pt-24">
          Bot WhatsApp untuk moderasi grup, downloader media, game, dan kebutuhan chat harian,
          tanpa memerlukan aplikasi tambahan.
        </p>
      </div>

      <section aria-labelledby="fitur" className="mt-20 md:mt-28">
        <h2 id="fitur" className="type-display text-3xl text-[var(--text)] md:text-4xl">
          Yang dikerjakan Asuma
        </h2>
        <div className="mt-10">
          {features.map((feature) => (
            <div
              key={feature.index}
              className="grid gap-2 border-t border-[var(--border)] py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6 md:py-7"
            >
              <p className="type-meta text-[var(--muted)] sm:col-span-1">{feature.index}</p>
              <h3 className="text-lg font-semibold text-[var(--text)] sm:col-span-3">
                {feature.name}
              </h3>
              <p className="leading-relaxed text-[var(--muted)] sm:col-span-5">{feature.detail}</p>
              <p className="type-meta text-[var(--accent-text)] sm:col-span-3 sm:text-right">
                {feature.meta}
              </p>
            </div>
          ))}
          <div className="border-t border-[var(--border)]" />
        </div>
      </section>

      <section aria-labelledby="visi" className="mt-20 grid gap-10 md:mt-28 md:grid-cols-12">
        <h2 id="visi" className="type-meta pt-2 text-[var(--muted)] md:col-span-3">
          visi
        </h2>
        <div className="md:col-span-9">
          <p className="type-display max-w-3xl text-3xl leading-tight text-[var(--text)] [text-wrap:balance] md:text-[2.6rem]">
            Teknologi yang baik mudah digunakan, memberi manfaat yang jelas, dan dapat diakses
            siapa saja.
          </p>
          <p className="mt-6 max-w-2xl leading-relaxed text-[var(--muted)]">
            Asuma dirancang untuk membantu aktivitas digital sehari-hari melalui WhatsApp dan web,
            dengan pengalaman yang produktif sekaligus menyenangkan bagi penggunanya. Fitur baru
            terus dikembangkan untuk kebutuhan grup, hiburan, dan aktivitas harian.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/register"
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-[var(--accent-strong)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong-hover)] ${focusRing}`}
            >
              Coba Asuma
            </Link>
            <Link
              href="/contact"
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] ${focusRing}`}
            >
              Kolaborasi dan saran
            </Link>
          </div>
        </div>
      </section>

      <NextRow href="/about/ditss" label="berikutnya" title="Founder: Ditss" />
    </PublicShell>
  );
}
