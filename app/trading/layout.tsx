// app/trading/layout.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { GlassNav } from "@/components/GlassNav";

export const metadata: Metadata = pageMetadata({
  title: 'Trading ASUMA',
  description:
    'Simulator trading ASUMA di AsumaBot: order book dan matching beneran, saldo mainan dari game. Buat belajar, bukan investasi, tidak bisa dicairkan.',
  path: '/trading',
});

export default function TradingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            {/* Ruang bawah di mobile supaya konten terakhir tidak
                tertutup GlassNav; GlassNav sendiri hanya tampil
                bila sudah login. */}
            <div className="pb-28 md:pb-0">{children}</div>
            <GlassNav />
        </>
    );
}
