import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { GlassNav } from "@/components/GlassNav";

export const metadata: Metadata = pageMetadata({
  title: 'Trading ASUMA',
  description:
    'Simulator edukasi trading ASUMA di Asuma dengan order book dan matching antar pengguna. Saldo bersifat simulasi, bukan investasi, dan tidak dapat dicairkan.',
  path: '/trading',
});

export default function TradingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <div className="pb-28 md:pb-0">{children}</div>
            <GlassNav />
        </>
    );
}
