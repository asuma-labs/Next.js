"use client";

import Link from "next/link";
import { Eye, Gamepad2, MessageCircle, Trophy, Users, Zap } from "lucide-react";

const display =
  "font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]";
const mono = "font-[family-name:var(--font-jetbrains)]";
const panel =
  "rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]";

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
    <div className="space-y-4 sm:space-y-5">
      {/* Header profil */}
      <section
        aria-label={`Profil ${displayName}`}
        className={`${panel} p-4 sm:p-5`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            className={`${display} flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#2563EB] text-2xl text-white sm:h-20 sm:w-20 sm:text-3xl`}
            aria-hidden="true"
          >
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className={`${display} flex flex-wrap items-center gap-2.5 text-[clamp(1.5rem,1.25rem+1.5vw,2rem)] leading-tight`}>
              <span className="min-w-0 break-words">{displayName}</span>
              {profile.vip && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wide text-amber-700 dark:text-amber-400">
                  VIP
                </span>
              )}
            </h1>
            {profile.name && displayName !== profile.name && (
              <p className={`${mono} mt-1 break-all text-sm text-[var(--muted)]`}>
                @{profile.name}
              </p>
            )}
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
              {profile.bio || "Belum ada bio."}
            </p>
            {(age !== null || gender) && (
              <p className="mt-2 flex flex-wrap gap-2 text-xs text-[var(--muted)]">
                {age !== null && (
                  <span className="rounded-full bg-[var(--surface-hover)] px-2.5 py-1 font-medium">
                    {age} tahun
                  </span>
                )}
                {gender && (
                  <span className="rounded-full bg-[var(--surface-hover)] px-2.5 py-1 font-medium">
                    {gender}
                  </span>
                )}
              </p>
            )}
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 rounded-2xl bg-[var(--surface-hover)] px-2 py-3 text-center"
            >
              <dt className="flex items-center justify-center gap-1.5 text-[11px] font-medium leading-tight text-[var(--muted)]">
                <stat.icon size={14} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                {stat.label}
              </dt>
              <dd className={`${mono} mt-1 truncate text-lg font-bold`}>
                {formatNumber(stat.value)}
              </dd>
            </div>
          ))}
        </dl>

        {profile.name && (
          <Link
            href={`/dashboard/chat?to=${encodeURIComponent(profile.name)}`}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] sm:w-auto"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Kirim pesan
          </Link>
        )}
      </section>

      {/* Statistik permainan */}
      <section aria-labelledby="statistik-permainan" className={`${panel} p-4 sm:p-5`}>
        <h2 id="statistik-permainan" className={`${display} flex items-center gap-2 text-lg`}>
          <Gamepad2 size={18} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
          Statistik permainan
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {gameStats.map((game) => (
            <GameCard key={game.title} {...game} />
          ))}
        </div>
      </section>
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
    <div className="min-w-0 rounded-2xl bg-[var(--surface-hover)] px-3 py-3 text-center">
      <p className={`${mono} truncate text-lg font-bold ${accent ? "text-[var(--accent-text)]" : ""}`}>
        {formatNumber(value)}
      </p>
      <p className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium leading-tight text-[var(--muted)]">
        {accent && <Zap size={12} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />}
        {title}
      </p>
    </div>
  );
}
