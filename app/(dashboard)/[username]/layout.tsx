import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';

// Metadata profil publik dari data publik saja (nama, bio, foto).
// Gagal ambil data: fallback aman, halaman tetap jalan.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const clean = decodeURIComponent(username).slice(0, 30);
  const fallback: Metadata = {
    title: `@${clean}`,
    description: `Profil @${clean} di AsumaBot, bot WhatsApp buatan Ditss.`,
    alternates: { canonical: `${SITE_URL}/${encodeURIComponent(clean)}` },
  };
  try {
    const res = await fetch(
      `https://api.asuma.my.id/api/profile/${encodeURIComponent(clean)}`,
      { next: { revalidate: 300 } },
    );
    if (!res.ok) return { ...fallback, robots: { index: false, follow: false } };
    const json = await res.json();
    const profile = json?.data?.profile;
    if (!profile?.name) return { ...fallback, robots: { index: false, follow: false } };
    const display = profile.displayName || profile.name;
    const description = profile.bio
      ? String(profile.bio).slice(0, 160)
      : `Profil ${display} (@${profile.name}) di AsumaBot, bot WhatsApp buatan Ditss.`;
    return {
      title: `${display} (@${profile.name})`,
      description,
      alternates: { canonical: `${SITE_URL}/${encodeURIComponent(profile.name)}` },
      openGraph: {
        type: 'profile',
        locale: 'id_ID',
        siteName: 'AsumaBot',
        title: `${display} (@${profile.name}) | AsumaBot`,
        description,
        url: `${SITE_URL}/${encodeURIComponent(profile.name)}`,
        images: profile.profilePic
          ? [{ url: profile.profilePic, alt: `Foto profil ${display}` }]
          : [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'AsumaBot' }],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${display} (@${profile.name}) | AsumaBot`,
        description,
        images: [profile.profilePic || '/opengraph-image'],
      },
    };
  } catch {
    return fallback;
  }
}

export default function UsernameLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
