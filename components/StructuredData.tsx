// Structured data jujur: WebSite + SoftwareApplication tanpa rating
// karangan dan tanpa harga palsu.
export default function StructuredData() {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'AsumaBot',
        url: 'https://www.asuma.my.id',
        inLanguage: 'id-ID',
        description:
          'AsumaBot itu bot WhatsApp buatan Ditss sendirian: perintah grup, downloader media, game, chat, dashboard, dan simulator trading buat belajar.',
        // Halaman utama situs, jujur sesuai route yang ada. Sinyal struktur
        // buat Google; sitelink tetap dipilih Google sendiri.
        hasPart: [
          { '@type': 'WebPage', name: 'Login', url: 'https://www.asuma.my.id/login' },
          { '@type': 'WebPage', name: 'Register', url: 'https://www.asuma.my.id/register' },
          { '@type': 'WebPage', name: 'Trading', url: 'https://www.asuma.my.id/trading' },
          { '@type': 'WebPage', name: 'Tentang', url: 'https://www.asuma.my.id/about' },
          { '@type': 'WebPage', name: 'Status', url: 'https://www.asuma.my.id/status' },
          { '@type': 'WebPage', name: 'Kontak', url: 'https://www.asuma.my.id/contact' },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        name: 'AsumaBot',
        applicationCategory: 'CommunicationApplication',
        operatingSystem: 'WhatsApp, Web',
        url: 'https://www.asuma.my.id',
        inLanguage: 'id-ID',
        description:
          'Bot WhatsApp buat grup dan chat harian dengan dashboard web, chat antar pengguna, game, dan simulator trading edukasi bersaldo mainan.',
        author: { '@type': 'Person', name: 'Ditss' },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
