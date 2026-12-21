'use client';

import { useMe } from '@/lib/use-me';
import {
  CopyValue,
  ErrorState,
  InfoRow,
  PageHeader,
  Skeleton,
  mono,
} from './_components';

export default function SettingsGeneralPage() {
  const { data, loading, failed, retry } = useMe();

  if (loading) return <Skeleton />;
  if (failed || !data) return <ErrorState onRetry={retry} />;

  const profile = data.profile ?? {};
  const economy = data.economy ?? {};

  return (
    <div>
      <PageHeader
        label="Account Settings"
        title="General"
        desc="Info akunmu apa adanya dari server. Yang belum bisa diubah dari web, kami tulis jujur di halaman terkait."
      />
      <section
        aria-labelledby="info-akun"
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-2"
      >
        <h2 id="info-akun" className="sr-only">
          Info akun
        </h2>
        <div className="divide-y divide-[var(--border)]">
          <InfoRow label="Nama">{profile.name ?? '-'}</InfoRow>
          <InfoRow label="Serial Number">
            <span className={`${mono} break-all`}>
              {profile.serialNumber ?? '-'}
            </span>
          </InfoRow>
          <InfoRow label="Referral Code">
            {profile.referralCode ? (
              <CopyValue value={profile.referralCode} />
            ) : (
              '-'
            )}
          </InfoRow>
          <InfoRow label="Status">{profile.vip ? 'VIP' : 'Biasa'}</InfoRow>
          <InfoRow label="Saldo Asuma">
            <span className={mono}>
              Rp {(economy.money ?? 0).toLocaleString('id-ID')}
            </span>
          </InfoRow>
          <InfoRow label="Level">
            <span className={mono}>{economy.level ?? 0}</span>
          </InfoRow>
        </div>
      </section>
    </div>
  );
}
