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
      { url: "/brand/asuma-icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/icons/ios/180.png", sizes: "180x180", type: "image/png" },
      { url: "/icons/ios/167.png", sizes: "167x167", type: "image/png" },
      { url: "/icons/ios/152.png", sizes: "152x152", type: "image/png" },
      { url: "/icons/ios/120.png", sizes: "120x120", type: "image/png" },
      { url: "/icons/ios/76.png", sizes: "76x76", type: "image/png" },
      { url: "/icons/ios/60.png", sizes: "60x60", type: "image/png" },
    ],
    other: [
      { rel: "android-chrome-192x192", url: "/icons/android-chrome-192x192.png" },
      { rel: "android-chrome-512x512", url: "/icons/android-chrome-512x512.png" },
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
