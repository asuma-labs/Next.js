'use client';

import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Bot,
  Check,
  Crown,
  MessageCircle,
  Package,
} from 'lucide-react';
import { useMe } from '@/lib/use-me';

const display = 'font-[family-name:var(--font-archivo)]';
const mono = 'font-[family-name:var(--font-jetbrains)]';
const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';

// Nomor WhatsApp bisnis admin. Belum ada payment gateway, jadi pembelian
// diarahkan ke chat ini dan pembayaran dikonfirmasi manual.
const ADMIN_WHATSAPP = '447920601019';

interface Plan {
  id: string;
  name: string;
  icon: typeof Crown;
  tagline: string;
  features: string[];
  message: string;
}

const PLANS: Plan[] = [
  {
    id: 'vip',
    name: 'VIP Premium',
    icon: Crown,
    tagline: 'Untuk akun pribadi.',
    features: [
      'Batas perintah lebih besar dari akun reguler',
      'Badge VIP di profil dan chat',
      'Fitur eksklusif VIP yang sudah tersedia di bot',
    ],
    message: 'Halo, saya ingin upgrade VIP Premium Asuma.',
  },
  {
    id: 'sewa-bot',
    name: 'Sewa Bot',
    icon: Bot,
    tagline: 'Untuk grup WhatsApp.',
    features: [
      'Bot Asuma bergabung ke grup selama masa sewa',
      'Fitur grup bot dapat digunakan anggota grup',
      'Masa sewa dan jumlah grup dibahas melalui chat',
    ],
    message: 'Halo, saya ingin menyewa bot Asuma untuk grup saya.',
  },
  {
    id: 'vip-sewa',
    name: 'VIP + Sewa Bot',
    icon: Package,
    tagline: 'Akun VIP dan bot grup dalam satu paket.',
    features: [
      'Semua keuntungan VIP Premium',
      'Bot Asuma bergabung ke grup selama masa sewa',
      'Satu proses pembelian untuk kedua layanan',
    ],
    message: 'Halo, saya ingin membeli paket VIP Premium + Sewa Bot Asuma.',
  },
];

function buyLink(plan: Plan, username?: string): string {
  const lines = [plan.message];
  if (username) lines.push(`Username: ${username}`);
  lines.push('Mohon informasi harga dan cara pembayarannya.');
  return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export default function UpgradePage() {
  const { data } = useMe();
  const username = data?.profile?.name || undefined;
  const isVip = Boolean(data?.profile?.vip);

  return (
    <div className="w-full space-y-6 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-[var(--border)] pb-6"
      >
        <h1
          className={`${display} flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[var(--text)] md:text-3xl`}
        >
          <ArrowUpRight className="h-6 w-6 shrink-0 text-[var(--accent-text)]" />
          Upgrade
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Pembayaran otomatis belum tersedia. Pilih paket dan tekan Beli sekarang
          untuk diarahkan ke WhatsApp admin. Harga dan cara pembayaran disampaikan
          melalui chat, dan paket aktif setelah pembayaran manual dikonfirmasi.
        </p>
        {isVip && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400">
            <Crown className="h-3.5 w-3.5" />
            Akun ini sudah VIP
          </p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLANS.map((plan, index) => {
          const Icon = plan.icon;
          return (
            <motion.section
              key={plan.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="flex h-full flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--border-hover)] sm:p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                <Icon className="h-5 w-5 text-[var(--accent-text)]" />
              </div>
              <h2
                className={`${display} mt-4 text-xl font-bold tracking-tight text-[var(--text)]`}
              >
                {plan.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{plan.tagline}</p>

              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm leading-relaxed text-[var(--muted)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-sm font-medium text-[var(--text)]">
                Harga dan pembayaran melalui WhatsApp admin
              </p>
              <a
                href={buyLink(plan, username)}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-3 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] ${focusRing}`}
              >
                <MessageCircle className="h-4 w-4" />
                Beli sekarang
              </a>
            </motion.section>
          );
        })}
      </div>

      <section className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
        <h2
          className={`${display} text-base font-bold tracking-tight text-[var(--text)]`}
        >
          Cara pembelian
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--muted)]">
          <li>Tekan Beli sekarang pada paket pilihan Anda.</li>
          <li>
            Anda diarahkan ke WhatsApp admin dengan pesan yang sudah terisi.
            Kirim pesan tersebut untuk melanjutkan.
          </li>
          <li>Admin menyampaikan harga dan cara pembayaran. Pembayaran dilakukan secara manual.</li>
          <li>Setelah pembayaran dikonfirmasi, admin mengaktifkan paket Anda.</li>
        </ol>
        <p className="mt-4 border-t border-[var(--border)] pt-4 text-sm leading-relaxed text-[var(--muted)]">
          Saldo Asuma tidak dijual. Saldo diperoleh dari permainan, klaim
          harian, dan hasil trading. Paket berbayar yang tersedia adalah VIP
          dan sewa bot.
        </p>
        {username && (
          <p className="mt-2 text-xs text-[var(--muted)]">
            Pesan WhatsApp otomatis menyertakan username Anda,{' '}
            <span className={mono}>@{username}</span>, agar admin dapat
            mengaktifkan paket pada akun yang tepat.
          </p>
        )}
      </section>
    </div>
  );
}
