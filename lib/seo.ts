import type { Metadata } from 'next';

export const SITE_URL = 'https://www.asuma.my.id';
export const SITE_NAME = 'AsumaBot';

// Satu pola metadata halaman publik: title unik, description jujur,
// canonical www, Open Graph + Twitter card gambar OG yang sama.
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const fullTitle = `${title} | AsumaBot`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url,
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'AsumaBot, bot WhatsApp buatan Ditss' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: ['/opengraph-image'],
    },
  };
}

export const noIndex: Metadata = {
  robots: { index: false, follow: false },
};
