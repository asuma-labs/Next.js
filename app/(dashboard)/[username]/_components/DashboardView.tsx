"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Copy,
  Eye,
  Gift,
  Settings,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import {
  Badge,
  Button,
  IconButton,
  PageHeader,
  Panel,
  buttonClassName,
} from "@/components/ui";

const display =
  "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";

function formatNumber(value: unknown) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

export default function DashboardView({ userData }: { userData: any }) {
  const { profile, economy, social } = userData;

  const stats = [
    { label: "Level", value: formatNumber(economy?.level), icon: Trophy, note: "Level akun saat ini" },
    { label: "Pengikut", value: formatNumber(social?.followers), icon: Users, note: "Pengikut profil publik" },
    { label: "Total EXP", value: formatNumber(economy?.exp), icon: Zap, note: "EXP dari aktivitas dan permainan" },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        label="Dashboard"
        title={
          <>
            <span className="min-w-0 break-words">
              Halo, {String(profile.displayName ?? "").trim() || profile.name}
            </span>
            {profile.vip && <Badge tone="warning">VIP</Badge>}
          </>
        }
        description="Saldo, level, dan aktivitas akun dalam satu tempat."
        className="pt-1"
      />

      <section
        aria-label="Saldo Asuma"
        className="rounded-[var(--radius-card)] bg-[var(--accent-strong)] p-5 text-white shadow-[var(--shadow-card)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-white">Saldo Asuma</p>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15" aria-hidden="true">
            <Wallet size={18} />
          </span>
        </div>
        <p className={`${display} mt-2 break-words text-[clamp(1.75rem,1.4rem+2vw,2.5rem)] leading-none`}>
          Rp {formatNumber(economy?.money)}
        </p>
        <p className="mt-2 text-sm text-white">
          Saldo diperoleh dari permainan, daily claim, dan hasil trading.
        </p>
      </section>

      <section aria-label="Statistik akun" className="grid grid-cols-3 gap-2 sm:gap-4">
        {stats.map((stat) => (
          <Panel as="div" key={stat.label} className="min-w-0 p-3 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-[var(--muted)] sm:text-sm">{stat.label}</p>
              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)] sm:flex" aria-hidden="true">
                <stat.icon size={16} />
              </span>
            </div>
            <p className={`${display} mt-1 truncate text-xl sm:text-3xl`}>{stat.value}</p>
            <p className="mt-1 hidden text-xs leading-relaxed text-[var(--muted)] sm:block sm:text-sm">
              {stat.note}
            </p>
          </Panel>
        ))}
      </section>

      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-5">
        <Panel aria-labelledby="aksi-cepat" className="min-w-0 p-4 sm:p-5 lg:col-span-3">
          <h2 id="aksi-cepat" className={`${display} text-lg`}>
            Aksi cepat
          </h2>
          <div className="mt-2 divide-y divide-[var(--border)]">
            <ActionRow
              icon={TrendingUp}
              title="Trading"
              desc="Simulator edukasi trading dengan saldo simulasi dan order book antar pengguna."
              href="/trading"
              cta="Buka Trading"
            />
            <ActionRow
              icon={Gift}
              title="Klaim harian"
              desc="Belum tersedia di web."
              cta="Lihat Klaim"
              onClick={() => alert("Klaim harian belum tersedia.")}
            />
            <ActionRow
              icon={Settings}
              title="Pengaturan"
              desc="Kelola akun, keamanan, dan tampilan."
              href="/settings"
              cta="Buka Pengaturan"
            />
          </div>
        </Panel>

        <Panel aria-labelledby="info-akun" className="min-w-0 p-4 sm:p-5 lg:col-span-2">
          <h2 id="info-akun" className={`${display} text-lg`}>
            Informasi akun
          </h2>
          <div className="mt-1 divide-y divide-[var(--border)]">
            <InfoRow label="Nomor seri">
              <span className={`${mono} min-w-0 break-all text-right text-sm`}>
                {profile.serialNumber ?? "-"}
              </span>
            </InfoRow>
            <InfoRow label="Kode referral">
              <ReferralCode code={profile.referralCode} />
            </InfoRow>
            <InfoRow label="Status akun">
              <Badge tone={profile.vip ? "warning" : "neutral"}>
                {profile.vip ? "VIP" : "Reguler"}
              </Badge>
            </InfoRow>
            <InfoRow label="Profil dilihat">
              <span className={`${mono} inline-flex items-center gap-1.5 text-sm`}>
                <Eye size={14} className="text-[var(--muted)]" aria-hidden="true" />
                {formatNumber(profile.profileViews)}
              </span>
            </InfoRow>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function ActionRow({
  icon: Icon,
  title,
  desc,
  href,
  cta,
  onClick,
}: {
  icon: typeof TrendingUp;
  title: string;
  desc: string;
  href?: string;
  cta: string;
  onClick?: () => void;
}) {
  const buttonClass = `${buttonClassName("primary", "pill")} shrink-0 px-4 min-[480px]:min-w-32`;
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-3 last:pb-1 min-[480px]:flex-row min-[480px]:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]" aria-hidden="true">
          <Icon size={19} />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{title}</span>
          <span className="mt-0.5 block text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
            {desc}
          </span>
        </span>
      </div>
      {href ? (
        <Link href={href} className={buttonClass}>
          {cta}
          <ChevronRight size={15} aria-hidden="true" />
        </Link>
      ) : (
        <Button size="pill" onClick={onClick} className="shrink-0 px-4 min-[480px]:min-w-32">
          {cta}
          <ChevronRight size={15} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 py-2.5">
      <span className="shrink-0 text-sm text-[var(--muted)]">{label}</span>
      {children}
    </div>
  );
}

function ReferralCode({ code }: { code?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  if (!code) return <span className="text-sm text-[var(--muted)]">-</span>;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <span className={`${mono} truncate text-sm text-[var(--accent-text)]`}>{code}</span>
      <IconButton
        onClick={copy}
        label={copied ? "Kode referral tersalin" : "Salin kode referral"}
        className="rounded-full"
      >
        {copied ? (
          <Check size={16} className="text-green-600 dark:text-green-400" aria-hidden="true" />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
      </IconButton>
      <span aria-live="polite" className="sr-only">
        {copied ? "Tersalin" : ""}
      </span>
      {copied && <span className="text-xs font-medium text-green-600 dark:text-green-400">Tersalin</span>}
    </span>
  );
}
