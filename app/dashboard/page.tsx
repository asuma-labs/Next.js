// app/dashboard/page.tsx
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bot,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  Eye,
  Gamepad2,
  TrendingUp,
  Trophy,
  UserRound,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { getToken, apiFetch, isUnauthorized } from '@/lib/auth';

const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [1000, 2000];

const display =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
const mono = 'font-[family-name:var(--font-jetbrains)]';

type DashboardData = {
  profile?: {
    name?: string;
    displayName?: string;
    bio?: string;
    vip?: boolean;
    serialNumber?: string;
    referralCode?: string;
    profileViews?: number;
  };
  economy?: {
    money?: number;
    level?: number;
    exp?: number;
  };
  games?: {
    rpgWins?: number;
    dungeonWins?: number;
    casinoWins?: number;
  };
  social?: {
    followers?: number;
  };
};

function formatNumber(value: unknown) {
  const number = Number(value ?? 0);
  return (Number.isFinite(number) ? number : 0).toLocaleString('id-ID');
}

export default function DashboardOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const cancelledRef = useRef(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setFailed(false);

    if (!getToken()) {
      router.push('/login');
      return;
    }

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        const res = await apiFetch('/api/dashboard/me');

        if (res.success && res.data && typeof res.data === 'object') {
          if (cancelledRef.current) return;
          setData(res.data as DashboardData);
          setLoading(false);
          return;
        }

        // success:false tanpa 401 bukan bukti sesi habis — bisa gangguan
        // sesaat di backend. Perlakukan sebagai error transien dan retry,
        // kecuali pesannya jelas soal otorisasi.
        const message = String(res.error || res.message || '').toLowerCase();
        if (message.includes('unauthorized') || message.includes('token')) {
          router.push('/login');
          return;
        }
        throw new Error(res.error || 'Respons dashboard tidak valid');
      } catch (error) {
        if (cancelledRef.current) return;

        // Hanya 401 yang berarti harus login ulang.
        if (isUnauthorized(error)) {
          router.push('/login');
          return;
        }

        if (attempt < MAX_ATTEMPTS - 1) {
          await new Promise((resolve) =>
            setTimeout(resolve, RETRY_DELAYS_MS[attempt])
          );
          if (cancelledRef.current) return;
          continue;
        }

        // Error transien setelah retry: tetap di halaman ini, token utuh.
        setFailed(true);
        setLoading(false);
      }
    }
  }, [router]);

  useEffect(() => {
    cancelledRef.current = false;
    loadDashboard();
    return () => {
      cancelledRef.current = true;
    };
  }, [loadDashboard]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (failed || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
          <h1 className={`${display} text-xl text-[var(--text)]`}>
            Dashboard lagi nggak bisa dimuat
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Koneksinya lagi bermasalah, bukan sesi kamu yang habis. Coba lagi
            sebentar lagi.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={loadDashboard}
              className="min-h-11 flex-1 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              Coba lagi
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="min-h-11 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              Ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const profile = data.profile ?? {};
  const economy = data.economy ?? {};
  const games = data.games ?? {};
  const social = data.social ?? {};
  const name = profile.name?.trim() || '-';
  const greetingName =
    profile.displayName?.trim() || profile.name?.trim() || 'kamu';
  const profileHref = profile.name?.trim()
    ? `/${encodeURIComponent(profile.name.trim())}`
    : '/dashboard';

  const stats = [
    {
      label: 'Saldo Asuma',
      value: `Rp ${formatNumber(economy.money)}`,
      icon: Wallet,
    },
    { label: 'Level', value: formatNumber(economy.level), icon: Trophy },
    { label: 'Total EXP', value: formatNumber(economy.exp), icon: Zap },
    { label: 'Pengikut', value: formatNumber(social.followers), icon: Users },
  ];

  const actions = [
    {
      icon: Bot,
      title: 'Bot WhatsApp',
      desc: 'Lihat tampilan penautan bot. Masih simulasi, belum nyambung ke WhatsApp asli.',
      href: '/dashboard/bot',
    },
    {
      icon: Download,
      title: 'Pengunduh',
      desc: 'Coba alur unduh media. Proses dan riwayatnya masih simulasi.',
      href: '/dashboard/downloader',
    },
    {
      icon: CreditCard,
      title: 'Upgrade',
      desc: 'VIP Premium dan sewa bot. Belinya lewat WhatsApp admin, pembayaran manual.',
      href: '/dashboard/billing',
    },
    {
      icon: TrendingUp,
      title: 'Trading',
      desc: 'Simulator belajar trading pakai saldo mainan, datanya dari order book nyata antar pengguna.',
      href: '/trading',
    },
    {
      icon: UserRound,
      title: 'Profil publikku',
      desc:
        name === '-'
          ? 'Nama profil belum kebaca dari server, jadi tautannya balik ke Ringkasan dulu.'
          : `Buka halaman publikmu di /${name}, sekalian lihat dashboard user.`,
      href: profileHref,
    },
  ];

  const gameStats = [
    { label: 'RPG Wins', value: games.rpgWins },
    { label: 'Dungeon Wins', value: games.dungeonWins },
    { label: 'Casino Wins', value: games.casinoWins },
  ];

  return (
    <div className="space-y-6 text-[var(--text)]">
      <header className="border-b border-[var(--border)] pb-5">
        <p className={`${mono} text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]`}>
          Ringkasan
        </p>
        <h1 className={`${display} mt-2 flex flex-wrap items-center gap-2.5 text-3xl sm:text-4xl`}>
          Halo, {greetingName}
          {profile.vip && (
            <span className="rounded-md border border-yellow-500/40 bg-yellow-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wide text-yellow-700 dark:text-yellow-400">
              VIP
            </span>
          )}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          {profile.bio?.trim()
            ? profile.bio.trim()
            : 'Ini ringkasan akunmu. Yang penting kelihatan dulu, sisanya tinggal pilih mau ngapain.'}
        </p>
      </header>

      <section
        aria-label="Ringkasan akun"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--muted)]">{stat.label}</p>
              <stat.icon
                size={16}
                className="shrink-0 text-[var(--accent-text)]"
                aria-hidden="true"
              />
            </div>
            <p className={`${mono} mt-2 truncate text-xl font-bold sm:text-2xl`}>
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <section aria-labelledby="mau-ngapain" className="min-w-0 lg:col-span-3">
          <h2 id="mau-ngapain" className={`${display} mb-3 text-lg`}>
            Mau ngapain?
          </h2>
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {actions.map((action) => (
              <ActionRow key={action.title} {...action} />
            ))}
          </div>
        </section>

        <div className="min-w-0 space-y-6 lg:col-span-2">
          <section aria-labelledby="info-akun">
            <h2 id="info-akun" className={`${display} mb-3 text-lg`}>
              Info akun
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              <InfoRow label="Serial Number">
                <span className={`${mono} break-all text-right text-sm`}>
                  {profile.serialNumber || '-'}
                </span>
              </InfoRow>
              <InfoRow label="Referral Code">
                <ReferralCode code={profile.referralCode} />
              </InfoRow>
              <InfoRow label="Status akun">
                <span className="text-sm font-medium">
                  {profile.vip ? 'VIP' : 'Biasa'}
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

          <section aria-labelledby="statistik-permainan">
            <h2
              id="statistik-permainan"
              className={`${display} mb-3 flex items-center gap-2 text-lg`}
            >
              <Gamepad2
                size={18}
                className="text-[var(--accent-text)]"
                aria-hidden="true"
              />
              Statistik permainan
            </h2>
            <div className="grid grid-cols-3 divide-x divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              {gameStats.map((stat) => (
                <div key={stat.label} className="min-w-0 px-3 py-4 text-center">
                  <p className={`${mono} truncate text-lg font-bold`}>
                    {formatNumber(stat.value)}
                  </p>
                  <p className="mt-1 truncate text-[11px] font-medium text-[var(--muted)]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat ringkasan dashboard">
      <div className="animate-pulse border-b border-[var(--border)] pb-5">
        <div className="h-3 w-24 rounded bg-[var(--surface-hover)]" />
        <div className="mt-3 h-9 w-56 max-w-full rounded-lg bg-[var(--surface-hover)]" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-[var(--surface-hover)]" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <div className="h-3 w-20 rounded bg-[var(--surface-hover)]" />
            <div className="mt-3 h-7 w-24 max-w-full rounded bg-[var(--surface-hover)]" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5" aria-hidden="true">
        <div className="animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 lg:col-span-3">
          <div className="h-5 w-32 rounded bg-[var(--surface-hover)]" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-[var(--surface-hover)]" />
                <div className="min-w-0 flex-1">
                  <div className="h-4 w-32 max-w-full rounded bg-[var(--surface-hover)]" />
                  <div className="mt-2 h-3 w-56 max-w-full rounded bg-[var(--surface-hover)]" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 lg:col-span-2">
          <div className="h-5 w-28 rounded bg-[var(--surface-hover)]" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="h-4 w-28 rounded bg-[var(--surface-hover)]" />
                <div className="h-4 w-20 rounded bg-[var(--surface-hover)]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionRow({
  icon: Icon,
  title,
  desc,
  href,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-hover)] text-[var(--accent-text)]">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-[var(--muted)]">
          {desc}
        </span>
      </span>
      <ChevronRight
        size={16}
        className="shrink-0 text-[var(--muted)]"
        aria-hidden="true"
      />
    </Link>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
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
      <span className={`${mono} truncate text-sm text-[var(--accent-text)]`}>
        {code}
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Referral code tersalin' : 'Salin referral code'}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        {copied ? (
          <Check
            size={16}
            className="text-green-600 dark:text-green-400"
            aria-hidden="true"
          />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Tersalin' : ''}
      </span>
      {copied && (
        <span className="text-xs font-medium text-green-600 dark:text-green-400">
          Tersalin
        </span>
      )}
    </span>
  );
}
