"use client";

import Link from "next/link";
import { Eye, Gamepad2, Mail, Trophy, Users, Zap } from "lucide-react";

const display =
  "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";

function formatNumber(value: unknown) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

export default function PublicProfileView({ userData }: { userData: any }) {
  const { profile, economy, games, social } = userData;
  const displayName =
    String(profile.displayName ?? "").trim() || String(profile.name ?? "");
  const initial = (displayName.trim().charAt(0) || "A").toUpperCase();
  // Umur/gender hanya ditampilkan bila API mengirimnya (artinya publik).
  const age =
    typeof profile.age === "number" && profile.age > 0 ? profile.age : null;
  const gender =
    typeof profile.gender === "string" && profile.gender.trim()
      ? profile.gender.trim()
      : null;

  const stats = [
    { label: "Pengikut", value: social?.followers, icon: Users },
    { label: "Level", value: economy?.level, icon: Trophy },
    { label: "Dilihat", value: profile.profileViews, icon: Eye },
  ];

  const gameStats = [
    { title: "Kemenangan RPG", value: games?.rpgWins },
    { title: "Kemenangan Dungeon", value: games?.dungeonWins },
    { title: "Kemenangan Kasino", value: games?.casinoWins },
    { title: "Total EXP", value: economy?.exp, accent: true },
  ];

  return (
    <div className="space-y-6">
      {/* Header profil */}
      <section
        aria-label={`Profil ${displayName}`}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            className={`${display} flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] text-2xl text-[var(--accent-text)] sm:h-20 sm:w-20 sm:text-3xl`}
            aria-hidden="true"
          >
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className={`${display} flex flex-wrap items-center gap-2.5 text-2xl sm:text-3xl`}>
              <span className="break-words">{displayName}</span>
              {profile.vip && (
                <span className="rounded-md border border-yellow-500/40 bg-yellow-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wide text-yellow-700 dark:text-yellow-400">
                  VIP
                </span>
              )}
            </h1>
            {profile.name && displayName !== profile.name && (
              <p className={`${mono} mt-1 break-all text-sm text-[var(--muted)]`}>
                @{profile.name}
              </p>
            )}
            <p className="mt-1 text-sm text-[var(--muted)]">
              {profile.bio || "Belum ada bio."}
            </p>
            {(age !== null || gender) && (
              <p className="mt-2 flex flex-wrap gap-2 text-xs text-[var(--muted)]">
                {age !== null && (
                  <span className="rounded-md border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-1">
                    {age} tahun
                  </span>
                )}
                {gender && (
                  <span className="rounded-md border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-1">
                    {gender}
                  </span>
                )}
              </p>
            )}
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 divide-x divide-[var(--border)] border-t border-[var(--border)] pt-5">
          {stats.map((stat) => (
            <div key={stat.label} className="px-2 text-center first:pl-0 last:pr-0">
              <dt className="flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                <stat.icon size={14} className="text-[var(--accent-text)]" aria-hidden="true" />
                {stat.label}
              </dt>
              <dd className={`${mono} mt-1 truncate text-lg font-bold sm:text-xl`}>
                {formatNumber(stat.value)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Statistik permainan */}
      <section aria-labelledby="statistik-permainan">
        <h2 id="statistik-permainan" className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Gamepad2 size={16} className="text-[var(--accent-text)]" aria-hidden="true" />
          Statistik permainan
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {gameStats.map((game) => (
            <GameCard key={game.title} {...game} />
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          className="min-h-11 w-full rounded-xl bg-[#2563EB] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] sm:w-auto"
        >
          Ikuti
        </button>
        {profile.name && (
          <Link
            href={`/dashboard/chat?to=${encodeURIComponent(profile.name)}`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-8 py-3 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] sm:w-auto"
          >
            <Mail size={16} className="text-[var(--accent-text)]" aria-hidden="true" />
            Kirim pesan
          </Link>
        )}
      </div>
    </div>
  );
}

function GameCard({
  title,
  value,
  accent = false,
}: {
  title: string;
  value: unknown;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
        {accent && <Zap size={13} className="text-[var(--accent-text)]" aria-hidden="true" />}
        {title}
      </p>
      <p
        className={`${mono} mt-2 truncate text-xl font-bold ${
          accent ? "text-[var(--accent-text)]" : "text-[var(--text)]"
        }`}
      >
        {formatNumber(value)}
      </p>
    </div>
  );
}
