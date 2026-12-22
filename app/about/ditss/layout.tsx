// app/about/ditss/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Founder: Ditss - Asuma",
  description: "Ditss adalah founder Asuma. Fokus pada pengembangan aplikasi web, backend API, dan bot WhatsApp.",
  openGraph: {
    title: "Founder: Ditss - Asuma",
    description: "Ditss (Aditia) adalah founder Asuma. Fokus pada pengembangan aplikasi web, backend API, dan bot WhatsApp.",
    url: "https://asuma.my.id/about/ditss",
  },
  alternates: {
    canonical: "https://asuma.my.id/about/ditss",
  },
};

export default function AboutDitssLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
