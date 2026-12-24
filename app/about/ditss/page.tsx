import {
  DisplayTitle,
  MetaLine,
  NextRow,
  PublicShell,
} from '@/components/PublicEditorial';

const focusAreas = [
  {
    name: 'Bot WhatsApp',
    detail: 'Perintah, moderasi grup, dan pengalaman chat yang menjadi inti Asuma.',
  },
  {
    name: 'Backend API',
    detail: 'Layanan di balik akun, chat, dan data yang dipakai bot serta dashboard.',
  },
  {
    name: 'Aplikasi web',
    detail: 'Dashboard dan halaman publik Asuma, dibangun dengan Next.js.',
  },
];

export default function AboutDitssPage() {
  return (
    <PublicShell>
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <MetaLine>tentang / founder</MetaLine>
          <DisplayTitle>
            Founder: <span className="text-[var(--accent-text)]">Ditss</span>
          </DisplayTitle>
        </div>
        <div className="md:col-span-4 md:pt-24">
          <p className="type-meta text-[var(--muted)]">peran</p>
          <p className="mt-1 text-lg font-semibold text-[var(--text)]">Founder Asuma</p>
          <p className="type-meta mt-6 text-[var(--muted)]">fokus</p>
          <p className="mt-1 leading-relaxed text-[var(--muted)]">
            Aplikasi web, backend API, dan bot WhatsApp.
          </p>
        </div>
      </div>

      <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-12">
        <div className="space-y-6 text-lg leading-relaxed text-[var(--muted)] md:col-span-7">
          <p>
            <strong className="font-semibold text-[var(--text)]">Ditss (Aditia)</strong> adalah
            founder Asuma, dengan fokus pada pengembangan produk digital yang praktis dan
            bermanfaat.
          </p>
          <p>
            Sebagai founder, Ditss memimpin pengembangan Asuma: platform bot WhatsApp dan web
            untuk moderasi grup, downloader media, game, chat antar pengguna, dashboard, dan
            simulator trading.
          </p>
          <p>
            Fokus pengembangannya mencakup bot WhatsApp, backend API, dan aplikasi web dengan
            Node.js, Next.js, dan teknologi JavaScript lainnya.
          </p>
        </div>
        <blockquote className="md:col-span-5 md:pt-2">
          <p className="type-display text-2xl leading-snug text-[var(--text)] [text-wrap:balance] md:text-3xl">
            &ldquo;Teknologi yang baik bekerja dengan sederhana dan memberi manfaat yang jelas
            bagi penggunanya.&rdquo;
          </p>
        </blockquote>
      </div>

      <section aria-labelledby="bidang" className="mt-20 md:mt-28">
        <h2 id="bidang" className="type-display text-3xl text-[var(--text)] md:text-4xl">
          Bidang pengembangan
        </h2>
        <div className="mt-10">
          {focusAreas.map((area, index) => (
            <div
              key={area.name}
              className="grid gap-2 border-t border-[var(--border)] py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6 md:py-7"
            >
              <p className="type-meta text-[var(--muted)] sm:col-span-1">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="text-lg font-semibold text-[var(--text)] sm:col-span-4">{area.name}</h3>
              <p className="leading-relaxed text-[var(--muted)] sm:col-span-7">{area.detail}</p>
            </div>
          ))}
          <div className="border-t border-[var(--border)]" />
        </div>
      </section>

      <NextRow href="/about/asuma" label="berikutnya" title="Mengenal Asuma" />
    </PublicShell>
  );
}
