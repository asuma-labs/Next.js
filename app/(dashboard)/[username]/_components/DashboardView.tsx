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

const display =
  "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";

function formatNumber(value: unknown) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

export default function DashboardView({ userData }: { userData: any }) {
  const { profile, economy, social } = userData;

  const stats = [
    {
      label: "Saldo Asuma",
      value: `Rp ${formatNumber(economy?.money)}`,
      icon: Wallet,
    },
    { label: "Level", value: formatNumber(economy?.level), icon: Trophy },
    { label: "Total EXP", value: formatNumber(economy?.exp), icon: Zap },
    { label: "Pengikut", value: formatNumber(social?.followers), icon: Users },
  ];

  return (
    <div className="space-y-6">
      {/* Sapaan */}
      <div>
        <h1 className={`${display} flex flex-wrap items-center gap-2.5 text-2xl sm:text-3xl`}>
          Halo, {String(profile.displayName ?? "").trim() || profile.name}
          {profile.vip && (
            <span className="rounded-md border border-yellow-500/40 bg-yellow-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wide text-yellow-700 dark:text-yellow-400">
              VIP
            </span>
          )}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Saldo, level, dan aktivitas akun dalam satu tempat.
        </p>
      </div>

      {/* Stat cards */}
      <section aria-label="Ringkasan akun" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--muted)]">{stat.label}</p>
              <stat.icon size={16} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            </div>
            <p className={`${mono} mt-2 truncate text-xl font-bold sm:text-2xl`}>{stat.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Aksi cepat */}
        <section aria-labelledby="aksi-cepat" className="lg:col-span-3">
          <h2 id="aksi-cepat" className="mb-3 text-sm font-semibold">
            Aksi cepat
          </h2>
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <ActionRow
              icon={TrendingUp}
              title="Trading"
              desc="Simulator edukasi trading dengan saldo simulasi"
              href="/trading"
            />
            <ActionRow
              icon={Gift}
              title="Klaim harian"
              desc="Belum tersedia di web"
              onClick={() => alert("Klaim harian belum tersedia.")}
            />
            <ActionRow
              icon={Settings}
              title="Pengaturan"
              desc="Kelola akun, keamanan, dan tampilan"
              href="/settings"
            />
          </div>
        </section>

        {/* Info akun */}
        <section aria-labelledby="info-akun" className="lg:col-span-2">
          <h2 id="info-akun" className="mb-3 text-sm font-semibold">
            Info akun
          </h2>
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
            <InfoRow label="Nomor seri">
              <span className={`${mono} break-all text-right text-sm`}>
                {profile.serialNumber ?? "-"}
              </span>
            </InfoRow>
            <InfoRow label="Kode referral">
              <ReferralCode code={profile.referralCode} />
            </InfoRow>
            <InfoRow label="Status akun">
              <span className="text-sm font-medium">
                {profile.vip ? "VIP" : "Reguler"}
              </span>
            </InfoRow>
            <InfoRow label="Profil dilihat">
              <span className={`${mono} inline-flex items-center gap-1.5 text-sm`}>
                <Eye size={14} className="text-[var(--muted)]" aria-hidden="true" />
                {formatNumber(profile.profileViews)}
              </span>
            </InfoRow>
          </div>
        </section>
      </div>
    </div>
  );
}

function ActionRow({
  icon: Icon,
  title,
  desc,
  href,
  onClick,
}: {
  icon: typeof TrendingUp;
  title: string;
  desc: string;
  href?: string;
  onClick?: () => void;
}) {
  const className =
    "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]";
  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-hover)] text-[var(--accent-text)]">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-[var(--muted)]">{desc}</span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-[var(--muted)]" aria-hidden="true" />
    </>
  );

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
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
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Kode referral tersalin" : "Salin kode referral"}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        {copied ? (
          <Check size={16} className="text-green-600 dark:text-green-400" aria-hidden="true" />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Tersalin" : ""}
      </span>
      {copied && <span className="text-xs font-medium text-green-600 dark:text-green-400">Tersalin</span>}
    </span>
  );
}
