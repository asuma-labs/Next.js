// app/[username]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getToken, removeToken, apiFetch } from '@/lib/auth';
import AppShell from './_components/AppShell';
import DashboardView from './_components/DashboardView';
import PublicProfileView from './_components/PublicProfileView';

export default function UserPage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const username = params.username;

  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const token = getToken();

      setLoading(true);
      setError('');

      try {
        const publicRes = await fetch(`https://api.asuma.my.id/api/profile/${username}`);
        if (!publicRes.ok) throw new Error('User not found');
        const publicData = await publicRes.json();

        // Username lama: backend membalas redirectTo ke username baru.
        const redirectTo = publicData?.data?.redirectTo ?? publicData?.redirectTo;
        if (
          typeof redirectTo === 'string' &&
          redirectTo &&
          redirectTo.toLowerCase() !== String(username).toLowerCase()
        ) {
          router.replace(`/${encodeURIComponent(redirectTo)}`);
          return;
        }

        if (token) {
          try {
            const privateRes = await apiFetch('/api/dashboard/me');
            if (privateRes.success && privateRes.data?.profile?.name === username) {
              setIsOwner(true);
              setUserData(privateRes.data);
              setLoading(false);
              return;
            }
          } catch {
            // Owner-check gagal: 401 berarti token sudah dibersihkan
            // apiFetch, error transien berarti backend lagi bermasalah.
            // Dua-duanya bukan alasan redirect ke login — data publik
            // sudah di tangan, tampilkan profil publik saja.
          }
        }

        setIsOwner(false);
        setUserData(publicData.data);
      } catch (err) {
        setError('Pengguna tidak ditemukan atau terjadi kesalahan.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [username, reloadKey, router]);

  const handleLogout = () => {
    removeToken();
    router.push('/login');
  };

  if (loading) {
    return (
      <AppShell username={username} isOwner={false} pageLabel="dashboard">
        <div aria-busy="true" aria-label="Memuat dashboard" className="space-y-6">
          <div className="space-y-2">
            <div className="h-8 w-56 max-w-full animate-pulse rounded-lg bg-[var(--surface-hover)]" />
            <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[var(--surface-hover)]" />
          </div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]"
              />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="h-52 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:col-span-3" />
            <div className="h-52 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:col-span-2" />
          </div>
          <span className="sr-only">Memuat…</span>
        </div>
      </AppShell>
    );
  }

  if (error || !userData) {
    return (
      <AppShell username={username} isOwner={false} pageLabel="dashboard">
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <h1 className="text-lg font-semibold">Tidak ditemukan</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {error || 'Pengguna tidak ditemukan atau terjadi kesalahan.'}
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="min-h-11 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                Coba lagi
              </button>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      username={username}
      displayName={userData.profile?.displayName || userData.profile?.name}
      isOwner={isOwner}
      pageLabel={isOwner ? 'dashboard' : 'profil'}
      onLogout={isOwner ? handleLogout : undefined}
    >
      {isOwner ? (
        <DashboardView userData={userData} />
      ) : (
        <PublicProfileView userData={userData} />
      )}
    </AppShell>
  );
}
