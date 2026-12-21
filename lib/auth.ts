'use client';

import Cookies from 'js-cookie';
import { API_URL } from './config';

export { API_URL };

const TOKEN_NAME = 'asuma_token';

/** Error dari apiFetch yang membawa status HTTP agar pemanggil bisa memutuskan. */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** True hanya bila error adalah 401 (sesi benar-benar tidak valid). */
export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

/**
 * Domain cookie bersama untuk apex + www (asuma.my.id redirect ke
 * www.asuma.my.id, cookie host-only tidak terbawa antar keduanya).
 * Di localhost/preview kembalikan undefined agar cookie tetap host-only.
 */
function cookieDomain(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const host = window.location.hostname;
  if (host === 'asuma.my.id' || host.endsWith('.asuma.my.id')) {
    return '.asuma.my.id';
  }
  return undefined;
}

export function getToken(): string | null {
  return Cookies.get(TOKEN_NAME) || null;
}

export function setToken(token: string) {
  Cookies.set(TOKEN_NAME, token, {
    expires: 7,
    path: '/',
    sameSite: 'Lax',
    secure:
      typeof window !== 'undefined' && window.location.protocol === 'https:',
    domain: cookieDomain(),
  });
}

export function removeToken() {
  // Hapus kedua varian: host-only (cookie lama) dan domain bersama.
  Cookies.remove(TOKEN_NAME, { path: '/' });
  const domain = cookieDomain();
  if (domain) {
    Cookies.remove(TOKEN_NAME, { path: '/', domain });
  }
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Route through local /api/ proxy relative URL to avoid CORS and failed fetches inside client iframe
  const targetUrl = endpoint.startsWith('/api') ? endpoint : `/api${endpoint}`;
  const res = await fetch(targetUrl, { ...options, headers });

  if (res.status === 401) {
    // Sesi benar-benar tidak valid: bersihkan token, tapi JANGAN redirect
    // dari sini. Pemanggil yang memutuskan (halaman publik tetap bisa tampil).
    removeToken();
    throw new ApiError('Unauthorized', 401);
  }

  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    // Error transien (5xx, gateway, HTML error): token JANGAN dibuang.
    throw new ApiError(
      `Server returned unexpected response (Status: ${res.status}).`,
      res.status
    );
  }

  return await res.json();
}
