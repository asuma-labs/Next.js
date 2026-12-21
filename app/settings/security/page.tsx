'use client';

import { useRouter } from 'next/navigation';
import { LogOut, ShieldCheck } from 'lucide-react';
import { removeToken } from '@/lib/auth';
import { useMe } from '@/lib/use-me';
import {
  ErrorState,
  InfoRow,
  PageHeader,
  Skeleton,
  focusRing,
} from '../_components';

export default function SettingsSecurityPage() {
  const router = useRouter();
  const { data, loading, failed, retry } = useMe();

  if (loading) return <Skeleton />;
  if (failed || !data) return <ErrorState onRetry={retry} />;

  const handleLogout = () => {
    removeToken();
    router.push('/login');
  };

  return (
    <div>
      <PageHeader
        label="Security"
        title="Keamanan & sesi"
        desc="Status sesi yang lagi kamu pakai. Ganti password, verifikasi dua langkah, dan riwayat login belum tersedia di backend, jadi belum kami tampilkan sebagai form."
      />
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-2">
        <div className="divide-y divide-[var(--border)]">
          <InfoRow label="Status sesi">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-[var(--accent-text)]"
                aria-hidden="true"
              />
              Login aktif sebagai {data.profile?.name ?? 'kamu'}
            </span>
          </InfoRow>
          <InfoRow label="Masa berlaku cookie">7 hari</InfoRow>
          <InfoRow label="Metode login">OTP / password via WhatsApp</InfoRow>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          Keluar dari perangkat ini
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
          Token di browser ini dihapus. Kamu perlu login lagi pakai OTP atau
          password buat masuk.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Keluar
        </button>
      </section>
    </div>
  );
}
