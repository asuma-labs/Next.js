// app/trading/layout.tsx
import type { Metadata } from "next";
import { GlassNav } from "@/components/GlassNav";

export const metadata: Metadata = {
    title: "Trading - Asuma Bot",
    description: "Trading aset virtual Asuma Bot secara real-time",
    openGraph: {
        title: "Trading - Asuma Bot",
        description: "Trading aset virtual Asuma Bot secara real-time",
        url: "https://asuma.my.id/trading",
    },
    robots: {
        index: false,
        follow: false,
    },
};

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
            <div className="pb-24 md:pb-0">{children}</div>
            <GlassNav />
        </>
    );
}
