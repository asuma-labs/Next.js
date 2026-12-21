'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useMe } from '@/lib/use-me';
import {
  ErrorState,
  InfoRow,
  PageHeader,
  Skeleton,
  focusRing,
  heading,
  mono,
} from '../_components';

export default function SettingsProfilePage() {
  const { data, loading, failed, retry } = useMe();

  if (loading) return <Skeleton />;
  if (failed || !data) return <ErrorState onRetry={retry} />;

  const profile = data.profile ?? {};
  const name = profile.name ?? 'kamu';

  return (
    <div>
      <PageHeader
        label="Account Settings"
        title="Profile"
        desc="Begini profilmu tampil ke orang lain. Edit profil belum bisa dari web, jadi di sini cuma ditampilkan apa adanya."
      />
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] font-[family-name:var(--font-archivo)] text-2xl font-bold text-white"
          >
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className={`${heading} flex flex-wrap items-center gap-2 text-2xl text-[var(--text)]`}>
              {name}
              {profile.vip && (
                <span className="rounded-md border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium uppercase tracking-widest text-[var(--accent-text)]">
                  VIP
                </span>
              )}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {profile.bio || 'Belum nulis bio.'}
            </p>
          </div>
        </div>

        <div className="mt-6 divide-y divide-[var(--border)] border-t border-[var(--border)]">
          <InfoRow label="Pengikut">
            <span className={mono}>
              {(data.social?.followers ?? 0).toLocaleString('id-ID')}
            </span>
          </InfoRow>
          <InfoRow label="Profil dilihat">
            <span className={mono}>
              {(profile.profileViews ?? 0).toLocaleString('id-ID')}
            </span>
          </InfoRow>
        </div>

        {profile.name && (
          <Link
            href={`/${profile.name}`}
            className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] ${focusRing}`}
          >
            Lihat profil publikku
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </section>
    </div>
  );
}
