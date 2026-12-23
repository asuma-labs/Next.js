// app/dashboard/page.tsx
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bot,
  CalendarCheck,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  Eye,
  Gamepad2,
  MessageCircle,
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

type DailyClaimStatus = {
  amount: number;
  timezone: string;
  claimDate: string;
  claimedToday: boolean;
  claimedAt: string | null;
  nextClaimAt: string;
  balance: number;
  claimedAmount?: number;
};

function formatNextClaim(nextClaimAt: string) {
  const date = new Date(nextClaimAt);
  if (Number.isNaN(date.getTime())) return 'besok pukul 00.00 WIB';
  const day = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return `besok, ${day}, pukul 00.00 WIB`;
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

        // success:false tanpa 401 bukan bukti sesi habis, bisa gangguan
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

  const [dailyClaim, setDailyClaim] = useState<DailyClaimStatus | null>(null);
  const [dailyClaimState, setDailyClaimState] = useState<
    'loading' | 'ready' | 'error'
  >('loading');
  const [claiming, setClaiming] = useState(false);
  const [claimMessage, setClaimMessage] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const loadDailyClaim = useCallback(async () => {
    setDailyClaimState('loading');
    try {
      const res = await apiFetch('/api/daily-claim');
      if (cancelledRef.current) return;
      if (res.success && res.data) {
        setDailyClaim(res.data as DailyClaimStatus);
        setDailyClaimState('ready');
        return;
      }
      setClaimError(
        res.message || 'Status daily claim belum dapat dimuat. Silakan coba lagi.'
      );
      setDailyClaimState('error');
    } catch (error) {
      if (cancelledRef.current) return;
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setClaimError(
        error instanceof Error && error.message
          ? error.message
          : 'Status daily claim belum dapat dimuat. Silakan coba lagi.'
      );
      setDailyClaimState('error');
    }
  }, [router]);

  useEffect(() => {
    if (getToken()) loadDailyClaim();
  }, [loadDailyClaim]);

  const handleClaim = useCallback(async () => {
    if (claiming) return;
    setClaiming(true);
    setClaimMessage(null);
    setClaimError(null);
    try {
      const res = await apiFetch('/api/daily-claim', { method: 'POST' });
      if (cancelledRef.current) return;
      if (res.success && res.data) {
        const status = res.data as DailyClaimStatus;
        setDailyClaim(status);
        setDailyClaimState('ready');
        setClaimMessage(
          `Daily claim berhasil. Saldo bertambah Rp ${formatNumber(status.claimedAmount ?? status.amount)}.`
        );
        setData((prev) =>
          prev
            ? {
                ...prev,
                economy: { ...prev.economy, money: status.balance },
              }
            : prev
        );
        return;
      }
      // Ditolak server (mis. sudah klaim hari ini): tampilkan pesan server
      // apa adanya dan segarkan status dari data yang dikirim server.
      if (res.data) {
        setDailyClaim(res.data as DailyClaimStatus);
        setDailyClaimState('ready');
      }
      setClaimError(
        res.message || 'Daily claim belum berhasil diproses. Silakan coba lagi.'
      );
    } catch (error) {
      if (cancelledRef.current) return;
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setClaimError(
        error instanceof Error && error.message
          ? error.message
          : 'Daily claim belum berhasil diproses. Silakan coba lagi.'
      );
    } finally {
      if (!cancelledRef.current) setClaiming(false);
    }
  }, [claiming, router]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (failed || !data) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
          <h1 className={`${display} text-xl text-[var(--text)]`}>
            Dashboard belum dapat dimuat
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Koneksi sedang bermasalah dan sesi Anda tidak berakhir. Silakan coba lagi sesaat lagi.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={loadDashboard}
              className="min-h-11 flex-1 rounded-full bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              Coba lagi
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="min-h-11 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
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
    { label: 'Level', value: formatNumber(economy.level), icon: Trophy, note: 'Level akun saat ini' },
    { label: 'Pengikut', value: formatNumber(social.followers), icon: Users, note: 'Pengikut profil publik' },
  ];

  const actions = [
    {
      icon: MessageCircle,
      title: 'Chat',
      desc: 'Room Chat dan pesan langsung antar pengguna Asuma.',
      href: '/dashboard/chat',
      cta: 'Buka Chat',
    },
    {
      icon: TrendingUp,
      title: 'Trading',
      desc: 'Simulator edukasi trading dengan saldo simulasi dan order book antar pengguna.',
      href: '/trading',
      cta: 'Buka Trading',
    },
    {
      icon: Bot,
      title: 'Bot WhatsApp',
      desc: 'Pratinjau penautan bot. Masih simulasi dan belum terhubung ke WhatsApp.',
      href: '/dashboard/bot',
      cta: 'Lihat Bot',
    },
    {
      icon: Download,
      title: 'Pengunduh',
      desc: 'Pratinjau alur unduh media. Proses dan riwayatnya masih simulasi.',
      href: '/dashboard/downloader',
      cta: 'Buka Pengunduh',
    },
    {
      icon: CreditCard,
      title: 'Upgrade',
      desc: 'VIP Premium dan sewa bot melalui WhatsApp admin dengan pembayaran manual.',
      href: '/dashboard/billing',
      cta: 'Lihat Upgrade',
    },
    {
      icon: UserRound,
      title: 'Profil publik',
      desc:
        name === '-'
          ? 'Nama profil belum termuat dari server, sehingga tautan ini kembali ke Ringkasan.'
          : `Profil publik Anda di /${name}.`,
      href: profileHref,
      cta: 'Lihat Profil',
    },
  ];

  const gameStats = [
    { label: 'Kemenangan RPG', value: games.rpgWins },
    { label: 'Kemenangan Dungeon', value: games.dungeonWins },
    { label: 'Kemenangan Kasino', value: games.casinoWins },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 text-[var(--text)] sm:space-y-5">
      <header className="pt-1">
        <p className="text-sm font-semibold text-[var(--accent-text)]">Dashboard</p>
        <h1 className={`${display} mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[clamp(1.5rem,1.25rem+1.5vw,2rem)] leading-tight [text-wrap:balance]`}>
          <span className="min-w-0 break-words">Halo, {greetingName}</span>
          {profile.vip && (
            <span className="rounded-full border border-yellow-500/40 bg-yellow-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wide text-yellow-700 dark:text-yellow-400">
              VIP
            </span>
          )}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
          {profile.bio?.trim()
            ? profile.bio.trim()
            : 'Ringkasan saldo, level, dan aktivitas akun Anda.'}
        </p>
      </header>

      <section
        aria-label="Saldo Asuma"
        className="rounded-[var(--radius-card)] bg-[#2563EB] p-5 text-white shadow-[var(--shadow-card)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-white/85">Saldo Asuma</p>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15" aria-hidden="true">
            <Wallet size={18} />
          </span>
        </div>
        <p className={`${display} mt-2 break-words text-[clamp(1.75rem,1.4rem+2vw,2.5rem)] leading-none`}>
          Rp {formatNumber(economy.money)}
        </p>
        <p className="mt-2 text-sm text-white/85">
          Saldo diperoleh dari permainan, daily claim, dan hasil trading.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link
            href="/trading"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-3 py-2.5 text-center text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2563EB]"
          >
            <TrendingUp size={16} aria-hidden="true" />
            Trading
          </Link>
          <Link
            href="/dashboard/billing"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/50 bg-white/10 px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2563EB]"
          >
            <CreditCard size={16} aria-hidden="true" />
            Upgrade
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="daily-claim"
        className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]" aria-hidden="true">
              <CalendarCheck size={19} />
            </span>
            <div className="min-w-0">
              <h2 id="daily-claim" className={`${display} text-lg`}>
                Daily Claim
              </h2>
              <p className="mt-0.5 text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
                {dailyClaimState === 'loading'
                  ? 'Memuat status daily claim…'
                  : dailyClaim?.claimedToday
                    ? `Sudah diklaim hari ini. Klaim berikutnya tersedia ${formatNextClaim(dailyClaim.nextClaimAt)}.`
                    : `Klaim saldo harian sebesar Rp ${formatNumber(dailyClaim?.amount ?? 5000)}, satu kali setiap hari (WIB).`}
              </p>
              <div aria-live="polite">
                {claimMessage && (
                  <p className="mt-2 text-sm font-medium text-green-600 dark:text-green-400">
                    {claimMessage}
                  </p>
                )}
                {claimError && (
                  <p className="mt-2 text-sm font-medium text-red-600 dark:text-red-400">
                    {claimError}
                  </p>
                )}
              </div>
            </div>
          </div>
          {dailyClaimState === 'error' ? (
            <button
              type="button"
              onClick={loadDailyClaim}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] sm:min-w-40"
            >
              Coba lagi
            </button>
          ) : (
            <button
              type="button"
              onClick={handleClaim}
              disabled={
                claiming ||
                dailyClaimState === 'loading' ||
                !!dailyClaim?.claimedToday
              }
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:bg-[var(--surface-hover)] disabled:text-[var(--muted)] sm:min-w-40"
            >
              {dailyClaim?.claimedToday && (
                <Check size={16} aria-hidden="true" />
              )}
              {claiming
                ? 'Memproses…'
                : dailyClaimState === 'loading'
                  ? 'Memuat…'
                  : dailyClaim?.claimedToday
                    ? 'Sudah diklaim'
                    : `Klaim Rp ${formatNumber(dailyClaim?.amount ?? 5000)}`}
            </button>
          )}
        </div>
      </section>

      <section aria-label="Statistik akun" className="grid grid-cols-2 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-[var(--muted)]">{stat.label}</p>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]" aria-hidden="true">
                <stat.icon size={16} />
              </span>
            </div>
            <p className={`${display} mt-1 truncate text-2xl sm:text-3xl`}>{stat.value}</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">{stat.note}</p>
          </div>
        ))}
      </section>

      <section
        aria-label="Total EXP"
        className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--muted)]">Total EXP</p>
            <p className={`${display} mt-1 truncate text-2xl sm:text-3xl`}>
              {formatNumber(economy.exp)}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
              EXP terkumpul dari aktivitas dan permainan di Asuma.
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]" aria-hidden="true">
            <Zap size={16} />
          </span>
        </div>
      </section>

      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-5">
        <section
          aria-labelledby="akses-cepat"
          className="min-w-0 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5 lg:col-span-3"
        >
          <h2 id="akses-cepat" className={`${display} text-lg`}>
            Akses cepat
          </h2>
          <div className="mt-2 divide-y divide-[var(--border)]">
            {actions.map((action) => (
              <ActionRow key={action.title} {...action} />
            ))}
          </div>
        </section>

        <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-2">
          <section
            aria-labelledby="info-akun"
            className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
          >
            <h2 id="info-akun" className={`${display} text-lg`}>
              Informasi akun
            </h2>
            <div className="mt-1 divide-y divide-[var(--border)]">
              <InfoRow label="Nomor seri">
                <span className={`${mono} min-w-0 break-all text-right text-sm`}>
                  {profile.serialNumber || '-'}
                </span>
              </InfoRow>
              <InfoRow label="Kode referral">
                <ReferralCode code={profile.referralCode} />
              </InfoRow>
              <InfoRow label="Status akun">
                <span className="text-sm font-medium">
                  {profile.vip ? 'VIP' : 'Reguler'}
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

          <section
            aria-labelledby="statistik-permainan"
            className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
          >
            <h2
              id="statistik-permainan"
              className={`${display} flex items-center gap-2 text-lg`}
            >
              <Gamepad2 size={18} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              Statistik permainan
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {gameStats.map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-0 rounded-2xl bg-[var(--surface-hover)] px-2 py-3 text-center"
                >
                  <p className={`${mono} truncate text-lg font-bold`}>
                    {formatNumber(stat.value)}
                  </p>
                  <p className="mt-1 text-[11px] font-medium leading-tight text-[var(--muted)]">
                    {stat.label.replace('Kemenangan ', '')}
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
            className="animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <div className="h-3 w-20 rounded bg-[var(--surface-hover)]" />
            <div className="mt-3 h-7 w-24 max-w-full rounded bg-[var(--surface-hover)]" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5" aria-hidden="true">
        <div className="animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 lg:col-span-3">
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
        <div className="animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 lg:col-span-2">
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
  cta,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  href: string;
  cta: string;
}) {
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
      <Link
        href={href}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] min-[480px]:min-w-32"
      >
        {cta}
        <ChevronRight size={15} aria-hidden="true" />
      </Link>
    </div>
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
        aria-label={copied ? 'Kode referral tersalin' : 'Salin kode referral'}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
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
