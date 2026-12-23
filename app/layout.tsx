import type { Metadata, Viewport } from "next";
import { Archivo, Figtree, JetBrains_Mono } from "next/font/google";
// import Script from "next/script"; <-- HAPUS ATAU KOMENTARI BARIS INI
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { FloatingThemeToggle } from "@/components/FloatingThemeToggle";
import StructuredData from "@/components/StructuredData";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F5F6" },
    { media: "(prefers-color-scheme: dark)", color: "#08090A" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.asuma.my.id"),
  title: {
    default: "AsumaBot, Bot WhatsApp untuk Grup dan Chat Harian",
    template: "%s | AsumaBot",
  },
  description: "AsumaBot adalah bot WhatsApp untuk grup dan chat harian, dilengkapi downloader media, game, chat antar pengguna, dashboard web, dan simulator trading edukasi.",
  keywords: [
    "whatsapp bot",
    "bot wa",    
    "asuma bot",
    "axuma bot",
    "bot asuma",
    "bot axuma",
    "bot whatsapp indonesia",
    "asuma.my.id",
  ],
  authors: [{ name: "Ditss", url: "https://www.asuma.my.id/about" }],
  creator: "Ditss",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://www.asuma.my.id",
    siteName: "AsumaBot",
    title: "AsumaBot, Bot WhatsApp untuk Grup dan Chat Harian",
    description: "AsumaBot adalah bot WhatsApp untuk grup dan chat harian, dilengkapi downloader media, game, chat antar pengguna, dashboard web, dan simulator trading edukasi.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Logo Asuma",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AsumaBot, Bot WhatsApp untuk Grup dan Chat Harian",
    description: "AsumaBot adalah bot WhatsApp untuk grup dan chat harian, dilengkapi downloader media, game, chat antar pengguna, dashboard web, dan simulator trading edukasi.",
    images: ["/opengraph-image"],
  },
  verification: {
    google: "hMmtzBFUiEDI1-fsDioUzB0VgKiARhdFCaAwKIBmEJw",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      { rel: "android-chrome-192x192", url: "/android-chrome-192x192.png" },
      { rel: "android-chrome-512x512", url: "/android-chrome-512x512.png" },
    ],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AsumaBot",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://www.asuma.my.id",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${archivo.variable} ${figtree.variable} ${jetbrainsMono.variable} bg-[var(--bg)] font-[family-name:var(--font-figtree)] text-[var(--text)] antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange={false}>
          <StructuredData />
          {children}
          <FloatingThemeToggle />
        </ThemeProvider>
        
        {/* --- BAGIAN INI SUDAH DIHAPUS --- */}
        {/* Script registrasi service worker dihapus agar tidak error 404 */}
        
      </body>
    </html>
  );
}
