'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CreditCard,
  Check,
  Crown,
  ShieldCheck,
  Clock,
  TrendingUp,
  Coins,
  History,
} from 'lucide-react';

const display = 'font-[family-name:var(--font-archivo)]';
const mono = 'font-[family-name:var(--font-jetbrains)]';
const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';
const card = 'rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6';

interface Invoice {
  id: string;
  plan: string;
  amount: string;
  date: string;
  status: 'paid' | 'pending';
}

export default function PlansBillingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Angka contoh tampilan
  const linkLimitUsed = 124;
  const linkLimitTotal = 1000;
  const daysLeft = 24;

  const invoices: Invoice[] = [
    { id: 'TX-78410', plan: 'VIP Premium - Bulanan', amount: 'Rp 49.000', date: '1 Juni 2026', status: 'paid' },
    { id: 'TX-76402', plan: 'VIP Premium - Bulanan', amount: 'Rp 49.000', date: '1 Mei 2026', status: 'paid' },
    { id: 'TX-74321', plan: 'VIP Premium - Bulanan', amount: 'Rp 49.000', date: '1 April 2026', status: 'paid' },
  ];

  const handleSubscribeSim = (planName: string) => {
    alert(`Ini masih simulasi pembayaran buat paket ${planName}, belum ada tagihan beneran.`);
  };

  const cycleButton = (cycle: 'monthly' | 'yearly') =>
    `flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors ${focusRing} ${
      billingCycle === cycle
        ? 'bg-[var(--surface-hover)] text-[var(--text)]'
        : 'text-[var(--muted)] hover:text-[var(--text)]'
    }`;

  const planCard =
    'flex h-full flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--border-hover)]';

  return (
    <div className="w-full space-y-6 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-[var(--border)] pb-6"
      >
        <h1 className={`${display} flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[var(--text)] md:text-3xl`}>
          <CreditCard className="h-6 w-6 shrink-0 text-[var(--accent-text)]" />
          Tagihan
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Lihat paket, pemakaian, dan riwayat pembayaran kamu. Data di halaman ini
          masih contoh, belum nyambung ke pembayaran asli.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`${card} flex flex-col justify-between md:col-span-2`}
        >
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">
              Paket aktif
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className={`${display} text-2xl font-bold tracking-tight text-[var(--text)]`}>
                VIP Premium
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400">
                <Crown className="h-3.5 w-3.5" /> Premium
              </span>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-[var(--muted)]">
              Di data contoh ini kamu tercatat pakai VIP Premium. Angka pemakaian di
              bawah juga masih contoh, bukan data akun beneran.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[var(--border)] pt-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                <Coins className="h-3.5 w-3.5" /> Pemakaian kuota
              </span>
              <p className={`${mono} text-xl font-bold text-[var(--text)]`}>
                {linkLimitUsed} / {linkLimitTotal}
              </p>
              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-hover)]"
                role="progressbar"
                aria-valuenow={linkLimitUsed}
                aria-valuemin={0}
                aria-valuemax={linkLimitTotal}
                aria-label="Pemakaian kuota (contoh)"
              >
                <div
                  className="h-full rounded-full bg-[#2563EB]"
                  style={{ width: `${(linkLimitUsed / linkLimitTotal) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                <Clock className="h-3.5 w-3.5" /> Tagihan berikutnya
              </span>
              <p className={`${mono} text-lg font-bold text-[var(--text)]`}>2 Juli 2026</p>
              <p className="text-xs font-medium text-[var(--muted)]">{daysLeft} hari lagi (contoh)</p>
            </div>

            <div className="flex items-end sm:col-span-2 lg:col-span-1">
              <button
                type="button"
                onClick={() =>
                  alert('Berhenti langganan dari sini masih simulasi. Kalau beneran mau berhenti, hubungi Ditss ya.')
                }
                className={`min-h-11 rounded-lg px-2 text-xs font-semibold text-[var(--muted)] transition-colors hover:text-red-600 hover:underline dark:hover:text-red-400 ${focusRing}`}
              >
                Berhenti langganan
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className={`${card} flex flex-col justify-between`}
        >
          <div className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]">
              <TrendingUp className="h-5 w-5 text-[var(--accent-text)]" />
            </div>
            <h3 className={`${display} font-bold text-[var(--text)]`}>Batas harian</h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Di paket contoh ini, batasnya <span className={mono}>100</span> perintah
              per hari. Angkanya masih contoh tampilan, ya.
            </p>
          </div>

          <div className="pt-6">
            <span className="flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4 shrink-0" /> Data contoh — belum ada pembayaran asli
            </span>
          </div>
        </motion.div>
      </div>

      <div className="space-y-6 pt-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className={`${display} text-xl font-bold tracking-tight text-[var(--text)]`}>
              Pilihan paket
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Harga dan fitur di bawah masih contoh tampilan, belum tentu sama dengan
              yang berlaku nanti.
            </p>
          </div>

          <div className="grid w-full max-w-xs grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1 sm:w-auto">
            <button
              type="button"
              aria-pressed={billingCycle === 'monthly'}
              onClick={() => setBillingCycle('monthly')}
              className={cycleButton('monthly')}
            >
              Bulanan
            </button>
            <button
              type="button"
              aria-pressed={billingCycle === 'yearly'}
              onClick={() => setBillingCycle('yearly')}
              className={cycleButton('yearly')}
            >
              Tahunan{' '}
              <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-400">
                Hemat 20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className={planCard}>
            <div className="space-y-6">
              <div className="space-y-1">
                <h4 className={`${display} text-lg font-bold text-[var(--text)]`}>Gratis</h4>
                <p className="text-xs text-[var(--muted)]">Buat coba-coba dulu.</p>
              </div>

              <div className="flex items-baseline">
                <span className={`${mono} text-4xl font-bold tracking-tight text-[var(--text)]`}>Rp 0</span>
                <span className="ml-1 text-xs font-medium text-[var(--muted)]">/ selamanya</span>
              </div>

              <ul className="space-y-3 border-t border-[var(--border)] pt-4">
                {[
                  '50 perintah per hari (contoh)',
                  'Antrean standar',
                  'Dashboard web',
                  'Profil publik dasar',
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs text-[var(--muted)]">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => handleSubscribeSim('Gratis')}
                className={`min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
              >
                Turun ke Gratis
              </button>
            </div>
          </div>

          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border-2 border-[#2563EB] bg-[var(--surface)] p-6">
            <div className="absolute right-0 top-0 rounded-bl-xl bg-[#2563EB] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
              Paket aktif
            </div>

            <div className="space-y-6">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <h4 className={`${display} text-lg font-bold text-[var(--text)]`}>VIP Premium</h4>
                  <Crown className="h-4 w-4 fill-amber-500 text-amber-500" />
                </div>
                <p className="text-xs text-[var(--muted)]">Buat yang pakai botnya lebih serius.</p>
              </div>

              <div className="flex items-baseline">
                <span className={`${mono} text-4xl font-bold tracking-tight text-[var(--text)]`}>
                  {billingCycle === 'monthly' ? 'Rp 49K' : 'Rp 39K'}
                </span>
                <span className="ml-1 text-xs font-medium text-[var(--muted)]">/ bulan</span>
              </div>

              <ul className="space-y-3 border-t border-[var(--border)] pt-4">
                {[
                  'Batas perintah harian lebih longgar',
                  'Antrean diprioritaskan',
                  '1.000 permintaan pengunduh (contoh)',
                  'Lencana VIP di profil',
                  'Bot jalan di server sewaan Ditss',
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs font-medium text-[var(--text)]">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                disabled
                className="min-h-11 w-full rounded-xl bg-[#2563EB] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-75"
              >
                Langganan aktif
              </button>
            </div>
          </div>

          <div className={planCard}>
            <div className="space-y-6">
              <div className="space-y-1">
                <h4 className={`${display} text-lg font-bold text-[var(--text)]`}>Kebutuhan khusus</h4>
                <p className="text-xs text-[var(--muted)]">Kalau kebutuhanmu di luar paket biasa.</p>
              </div>

              <div className="flex items-baseline">
                <span className={`${display} text-4xl font-bold tracking-tight text-[var(--text)]`}>
                  Ngobrol dulu
                </span>
              </div>

              <ul className="space-y-3 border-t border-[var(--border)] pt-4">
                {[
                  'Lebih dari satu nomor WhatsApp',
                  'Integrasi webhook/API custom',
                  'Tampilan merek sendiri',
                  'Dukungan langsung dari Ditss',
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs text-[var(--muted)]">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={() => handleSubscribeSim('Kebutuhan khusus')}
                className={`min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
              >
                Hubungi Ditss
              </button>
            </div>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`${card} space-y-6`}
      >
        <h3 className={`${display} flex items-center gap-2 text-lg font-bold text-[var(--text)]`}>
          <History className="h-5 w-5 text-[var(--accent-text)]" />
          Riwayat transaksi
        </h3>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] font-semibold text-[var(--muted)]">
                <th scope="col" className="px-2 py-3">ID transaksi</th>
                <th scope="col" className="px-2 py-3">Paket</th>
                <th scope="col" className="px-2 py-3">Jumlah</th>
                <th scope="col" className="px-2 py-3">Tanggal</th>
                <th scope="col" className="px-2 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {invoices.map((inv) => (
                <tr key={inv.id} className="text-[var(--text)]">
                  <td className={`${mono} px-2 py-3.5 font-bold`}>{inv.id}</td>
                  <td className="px-2 py-3.5 font-medium">{inv.plan}</td>
                  <td className={`${mono} px-2 py-3.5 font-semibold`}>{inv.amount}</td>
                  <td className="px-2 py-3.5 text-[var(--muted)]">{inv.date}</td>
                  <td className="px-2 py-3.5 text-right">
                    {inv.status === 'paid' ? (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-700 dark:text-emerald-400">
                        Lunas
                      </span>
                    ) : (
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-bold text-amber-700 dark:text-amber-400">
                        Menunggu
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
