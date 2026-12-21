"use client";

import { User, Users, Trophy, Wallet, Gamepad2 } from "lucide-react";

export default function PublicProfileView({ userData }: { userData: any }) {
  const { profile, economy, games, social } = userData;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Card */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 relative overflow-hidden">
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="bg-[var(--surface)] w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold text-[var(--text)] shadow-lg">
            {profile.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text)] flex items-center gap-2">
              {profile.name}
              {profile.vip && <span className="text-[10px] bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 px-2 py-0.5 rounded-full border border-yellow-500/30">VIP</span>}
            </h1>
            <p className="text-[var(--muted)] text-sm mt-1">{profile.bio || "Player Asuma MD"}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-[var(--border)]">
          <StatItem label="Pengikut" value={social.followers} icon={<Users className="w-4 h-4 text-[var(--accent-text)]" />} />
          <StatItem label="Level" value={economy.level} icon={<Trophy className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />} />
          <StatItem label="Dilihat" value={profile.profileViews} icon={<User className="w-4 h-4 text-[var(--accent-text)]" />} />
        </div>
      </div>

      {/* Games Stats */}
      <div>
        <h3 className="text-sm font-semibold text-[var(--muted)] mb-3 flex items-center gap-2">
          <Gamepad2 className="w-4 h-4" /> Statistik Permainan
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <GameCard title="RPG Wins" value={games.rpgWins} color="text-green-600 dark:text-green-400" bg="bg-green-500/10" />
          <GameCard title="Dungeon Wins" value={games.dungeonWins} color="text-red-600 dark:text-red-400" bg="bg-red-500/10" />
          <GameCard title="Casino Wins" value={games.casinoWins} color="text-pink-600 dark:text-pink-400" bg="bg-pink-500/10" />
          <GameCard title="Total EXP" value={economy.exp.toLocaleString()} color="text-[var(--accent-text)]" bg="bg-[#2563EB]/10" />
        </div>
      </div>

      {/* Action Button */}
      <button className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-95">
        Ikuti Pengguna
      </button>
    </div>
  );
}

function StatItem({ label, value, icon }: any) {
  return (
    <div className="text-center">
      <div className="flex justify-center mb-1">{icon}</div>
      <div className="font-bold text-lg text-[var(--text)]">{value.toLocaleString()}</div>
      <div className="text-xs text-[var(--muted)] uppercase tracking-wider">{label}</div>
    </div>
  );
}

function GameCard({ title, value, color, bg }: any) {
  return (
    <div className={`p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]${bg}`}>
      <p className="text-xs text-[var(--muted)] mb-1">{title}</p>
      <p className={`text-xl font-bold${color}`}>{value.toLocaleString()}</p>
    </div>
  );
}
