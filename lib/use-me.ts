'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, getToken, isUnauthorized } from './auth';

export interface MeData {
  profile?: {
    name?: string;
    displayName?: string;
    bio?: string;
    vip?: boolean;
    serialNumber?: string;
    referralCode?: string;
    profileViews?: number;
    birthDate?: string | null;
    age?: number | null;
    agePublic?: boolean;
    gender?: string;
    genderPublic?: boolean;
    usernameChangedAt?: number | string | null;
    profilePic?: string | null;
    avatar?: string | null;
    banner?: string | null;
  };
  economy?: { money?: number; level?: number; exp?: number };
  games?: { rpgWins?: number; dungeonWins?: number; casinoWins?: number };
  social?: { followers?: number };
}

const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [1000, 2000];

/**
 * Ambil data akun dari /api/dashboard/me dengan perilaku sesi yang sama
 * seperti /dashboard: tanpa token/401 ke /login, error transien di-retry
 * 3x lalu state error (token tidak dibuang).
 */
export function useMe() {
  const router = useRouter();
  const [data, setData] = useState<MeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const cancelledRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);

    if (!getToken()) {
      router.push('/login');
      return;
    }

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        const res = await apiFetch('/api/dashboard/me');
        if (res.success && res.data) {
          if (!cancelledRef.current) {
            setData(res.data as MeData);
            setLoading(false);
          }
          return;
        }
        const message = String(res.error || res.message || '').toLowerCase();
        if (message.includes('unauthorized') || message.includes('token')) {
          router.push('/login');
          return;
        }
        throw new Error(res.error || 'Respons tidak valid');
      } catch (error) {
        if (cancelledRef.current) return;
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
        setFailed(true);
        setLoading(false);
      }
    }
  }, [router]);

  useEffect(() => {
    cancelledRef.current = false;
    load();
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  return { data, loading, failed, retry: load };
}
