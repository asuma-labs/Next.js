'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Loader2,
  LogOut,
  MonitorSmartphone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { apiFetch, removeToken } from '@/lib/auth';
import { useMe } from '@/lib/use-me';
import { ErrorState, PageHeader, Skeleton, focusRing, heading, mono } from '../_components';

const inputClass =
  'min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors hover:border-[var(--border-hover)] focus:border-[#2563EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60';
const labelClass = 'block text-sm font-medium text-[var(--text)]';
const hintClass = 'mt-1.5 text-xs leading-relaxed text-[var(--muted)]';
const sectionClass =
  'mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6';

type Session = {
  id: string;
  ip?: string;
  city?: string;
  country?: string;
  device?: string;
  userAgent?: string;
  createdAt?: string | number;
  lastSeenAt?: string | number;
  current?: boolean;
  loginMethod?: string;
};

type HistoryItem = {
  id?: string | number;
  success?: boolean;
  status?: string;
  ip?: string;
  city?: string;
  country?: string;
  device?: string;
  userAgent?: string;
  method?: string;
  loginMethod?: string;
  reason?: string;
  createdAt?: string | number;
  at?: string | number;
};

type ActivityItem = {
  id?: string | number;
  type?: string;
  action?: string;
  label?: string;
  description?: string;
  ip?: string;
  createdAt?: string | number;
  at?: string | number;
};

type ListState<T> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; items: T[] };

function asArray<T>(res: any, keys: string[]): T[] {
  if (Array.isArray(res)) return res as T[];
  for (const key of keys) {
    if (Array.isArray(res?.[key])) return res[key] as T[];
    if (Array.isArray(res?.data?.[key])) return res.data[key] as T[];
  }
  if (Array.isArray(res?.data)) return res.data as T[];
  return [];
}

function errorMessage(res: any, fallback: string): string {
  const message = res?.message || res?.error;
  return typeof message === 'string' && message.trim() ? message : fallback;
}

function formatTime(value?: string | number): string {
  if (value === undefined || value === null || value === '') return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function placeOf(item: { city?: string; country?: string }): string {
  return [item.city, item.country].filter(Boolean).join(', ') || 'Lokasi tidak diketahui';
}

export default function SettingsSecurityPage() {
  const { data, loading, failed, retry } = useMe();

  if (loading) return <Skeleton />;
  if (failed || !data) return <ErrorState onRetry={retry} />;

  return <SecurityCenter name={data.profile?.name} />;
}

function SecurityCenter({ name }: { name?: string }) {
  const router = useRouter();
  const [sessions, setSessions] = useState<ListState<Session>>({ kind: 'loading' });
  const [history, setHistory] = useState<ListState<HistoryItem>>({ kind: 'loading' });
  const [activity, setActivity] = useState<ListState<ActivityItem>>({ kind: 'loading' });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revokingOthers, setRevokingOthers] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      const res = await apiFetch('/api/users/me/sessions');
      if (res?.success === false || res?.error) throw new Error(errorMessage(res, 'Gagal memuat sesi.'));
      setSessions({ kind: 'ready', items: asArray<Session>(res, ['sessions']) });
    } catch (error) {
      setSessions({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Gagal memuat sesi aktif.',
      });
    }
  }, []);

  useEffect(() => {
    loadSessions();
    (async () => {
      try {
        const res = await apiFetch('/api/users/me/login-history');
        if (res?.success === false || res?.error) throw new Error(errorMessage(res, 'Gagal memuat riwayat login.'));
        setHistory({ kind: 'ready', items: asArray<HistoryItem>(res, ['history', 'loginHistory', 'items']) });
      } catch (error) {
        setHistory({
          kind: 'error',
          message: error instanceof Error ? error.message : 'Gagal memuat riwayat login.',
        });
      }
    })();
    (async () => {
      try {
        const res = await apiFetch('/api/users/me/activity');
        if (res?.success === false || res?.error) throw new Error(errorMessage(res, 'Gagal memuat aktivitas akun.'));
        setActivity({ kind: 'ready', items: asArray<ActivityItem>(res, ['activity', 'activities', 'items']) });
      } catch (error) {
        setActivity({
          kind: 'error',
          message: error instanceof Error ? error.message : 'Gagal memuat aktivitas akun.',
        });
      }
    })();
  }, [loadSessions]);

  const revokeSession = async (session: Session) => {
    if (busyId) return;
    setBusyId(session.id);
    setNotice(null);
    try {
      const res = await apiFetch(`/api/users/me/sessions/${encodeURIComponent(session.id)}`, {
        method: 'DELETE',
      });
      if (res?.success === false || res?.error) throw new Error(errorMessage(res, 'Gagal mencabut sesi.'));
      if (session.current) {
        removeToken();
        router.push('/login');
        return;
      }
      setSessions((prev) =>
        prev.kind === 'ready'
          ? { kind: 'ready', items: prev.items.filter((item) => item.id !== session.id) }
          : prev
      );
      setNotice({ kind: 'success', message: 'Sesi telah dicabut. Perangkat tersebut harus masuk kembali.' });
    } catch (error) {
      setNotice({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Gagal mencabut sesi. Coba lagi.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const revokeOthers = async () => {
    if (revokingOthers) return;
    setRevokingOthers(true);
    setNotice(null);
    try {
      const res = await apiFetch('/api/users/me/sessions/revoke-others', { method: 'POST' });
      if (res?.success === false || res?.error) throw new Error(errorMessage(res, 'Gagal mengeluarkan perangkat lain.'));
      await loadSessions();
      setNotice({ kind: 'success', message: 'Semua perangkat lain telah dikeluarkan. Sesi ini tetap aktif.' });
    } catch (error) {
      setNotice({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Gagal mengeluarkan perangkat lain. Silakan coba lagi.',
      });
    } finally {
      setRevokingOthers(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    router.push('/login');
  };

  const otherCount =
    sessions.kind === 'ready' ? sessions.items.filter((item) => !item.current).length : 0;

  return (
    <div>
      <PageHeader
        label="Keamanan"
        title="Keamanan & sesi"
        desc={`Sesi aktif untuk ${name ?? 'akun ini'}. Tinjau perangkat yang terhubung, cabut sesi yang tidak dikenali, dan kelola password.`}
      />

      {notice && (
        <p
          aria-live="polite"
          className={`mb-6 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm ${
            notice.kind === 'success'
              ? 'text-green-600 dark:text-green-400'
              : 'text-red-600 dark:text-red-400'
          }`}
        >
          {notice.message}
        </p>
      )}

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className={`${heading} text-lg text-[var(--text)]`}>Sesi aktif</h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
              Tidak mengenali perangkat tertentu? Cabut sesinya, kemudian ganti password.
            </p>
          </div>
          <button
            type="button"
            onClick={revokeOthers}
            disabled={revokingOthers || otherCount === 0}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
          >
            {revokingOthers && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Keluar dari semua perangkat lain
          </button>
        </div>

        <div className="mt-5">
          {sessions.kind === 'loading' && <ListLoading label="Memuat sesi aktif…" />}
          {sessions.kind === 'error' && <ListError message={sessions.message} onRetry={loadSessions} />}
          {sessions.kind === 'ready' && sessions.items.length === 0 && (
            <p className="text-sm text-[var(--muted)]">Belum ada sesi yang tercatat.</p>
          )}
          {sessions.kind === 'ready' && sessions.items.length > 0 && (
            <ul className="divide-y divide-[var(--border)]">
              {sessions.items.map((session) => (
                <li key={session.id} className="flex flex-wrap items-start gap-4 py-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--muted)]">
                    <MonitorSmartphone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-[var(--text)]">
                      {session.device || 'Perangkat tidak dikenal'}
                      {session.current && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-2 py-0.5 text-[11px] font-medium text-white">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          Sesi ini
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                      {placeOf(session)}
                      {session.ip && (
                        <>
                          {' · '}
                          <span className={mono}>{session.ip}</span>
                        </>
                      )}
                      {session.loginMethod && <> · masuk melalui {session.loginMethod}</>}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted)]">
                      Login {formatTime(session.createdAt)} · terakhir aktif{' '}
                      {formatTime(session.lastSeenAt)}
                    </p>
                    {session.userAgent && (
                      <p className={`${mono} mt-1 break-all text-[11px] leading-relaxed text-[var(--muted)]`}>
                        {session.userAgent}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => revokeSession(session)}
                    disabled={busyId !== null}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
                  >
                    {busyId === session.id && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    {session.current ? 'Keluar' : 'Cabut sesi'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <PasswordSection />

      <section className={sectionClass}>
        <h2 className={`${heading} text-lg text-[var(--text)]`}>Riwayat login</h2>
        <div className="mt-4">
          {history.kind === 'loading' && <ListLoading label="Memuat riwayat login…" />}
          {history.kind === 'error' && <ListError message={history.message} />}
          {history.kind === 'ready' && history.items.length === 0 && (
            <p className="text-sm text-[var(--muted)]">Belum ada riwayat login yang tercatat.</p>
          )}
          {history.kind === 'ready' && history.items.length > 0 && (
            <ul className="divide-y divide-[var(--border)]">
              {history.items.map((item, index) => {
                const ok =
                  item.success === true ||
                  item.status === 'success' ||
                  item.status === 'ok';
                const failed =
                  item.success === false ||
                  item.status === 'failed' ||
                  item.status === 'failure';
                return (
                  <li key={item.id ?? index} className="flex flex-wrap items-start gap-3 py-3.5">
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] ${
                        failed
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-green-600 dark:text-green-400'
                      }`}
                    >
                      {failed ? (
                        <X className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[var(--text)]">
                        {failed ? 'Login gagal' : ok ? 'Login berhasil' : 'Percobaan login'}
                        {(item.method || item.loginMethod) && (
                          <span className="font-normal text-[var(--muted)]">
                            {' '}
                            melalui {item.method || item.loginMethod}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted)]">
                        {formatTime(item.createdAt ?? item.at)} · {placeOf(item)}
                        {item.ip && (
                          <>
                            {' · '}
                            <span className={mono}>{item.ip}</span>
                          </>
                        )}
                        {item.device && <> · {item.device}</>}
                        {item.reason && <> · {item.reason}</>}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={`${heading} text-lg text-[var(--text)]`}>Aktivitas akun</h2>
        <div className="mt-4">
          {activity.kind === 'loading' && <ListLoading label="Memuat aktivitas akun…" />}
          {activity.kind === 'error' && <ListError message={activity.message} />}
          {activity.kind === 'ready' && activity.items.length === 0 && (
            <p className="text-sm text-[var(--muted)]">Belum ada aktivitas yang tercatat.</p>
          )}
          {activity.kind === 'ready' && activity.items.length > 0 && (
            <ul className="divide-y divide-[var(--border)]">
              {activity.items.map((item, index) => (
                <li key={item.id ?? index} className="py-3.5">
                  <p className="text-sm font-medium text-[var(--text)]">
                    {item.label || item.description || item.action || item.type || 'Aktivitas akun'}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted)]">
                    {formatTime(item.createdAt ?? item.at)}
                    {item.ip && (
                      <>
                        {' · '}
                        <span className={mono}>{item.ip}</span>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={`${heading} text-sm font-semibold text-[var(--text)]`}>
          Keluar dari perangkat ini
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
          Token di browser ini akan dihapus. Untuk masuk kembali, gunakan OTP
          atau password.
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

function ListLoading({ label }: { label: string }) {
  return (
    <p className="inline-flex items-center gap-2 text-sm text-[var(--muted)]" aria-busy="true">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      {label}
    </p>
  );
}

function ListError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`inline-flex min-h-11 items-center rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}

function PasswordSection() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (newPassword.length < 6) {
      setResult({ kind: 'error', message: 'Password baru minimal 6 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setResult({ kind: 'error', message: 'Konfirmasi password tidak sama. Silakan periksa kembali.' });
      return;
    }
    if (!currentPassword && !otp.trim()) {
      setResult({
        kind: 'error',
        message: 'Masukkan password lama, atau kode OTP jika akun belum memiliki password.',
      });
      return;
    }
    setSaving(true);
    setResult(null);
    try {
      const body: Record<string, string> = { newPassword };
      if (currentPassword) body.currentPassword = currentPassword;
      if (otp.trim()) body.otp = otp.trim();
      const res = await apiFetch('/api/users/me/password', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res?.success === false || res?.error) {
        throw new Error(errorMessage(res, 'Gagal menyimpan password.'));
      }
      setCurrentPassword('');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setResult({
        kind: 'success',
        message:
          typeof res?.message === 'string' && res.message
            ? res.message
            : 'Password tersimpan. Sesi pada perangkat lain telah dikeluarkan.',
      });
    } catch (error) {
      setResult({
        kind: 'error',
        message:
          error instanceof Error && error.message
            ? error.message
            : 'Gagal menyimpan password. Silakan coba lagi nanti.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={sectionClass}>
      <h2 className={`${heading} text-lg text-[var(--text)]`}>Password</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
        Jika sudah memiliki password, masukkan password lama. Jika belum, minta
        kode OTP melalui login WhatsApp dan masukkan kodenya di sini. Setelah
        password diganti, sesi pada perangkat lain akan dikeluarkan.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="current-password" className={labelClass}>
              Password lama
            </label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Kosongkan jika belum memiliki password"
              className={`${inputClass} mt-2`}
            />
          </div>
          <div>
            <label htmlFor="password-otp" className={labelClass}>
              Kode OTP
            </label>
            <input
              id="password-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6 digit dari WhatsApp"
              aria-describedby="password-otp-hint"
              className={`${inputClass} ${mono} mt-2`}
            />
            <p id="password-otp-hint" className={hintClass}>
              Hanya diperlukan jika akun belum memiliki password.
            </p>
          </div>
          <div>
            <label htmlFor="new-password" className={labelClass}>
              Password baru
            </label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              aria-describedby="new-password-hint"
              className={`${inputClass} mt-2`}
            />
            <p id="new-password-hint" className={hintClass}>
              Minimal 6 karakter. Gunakan password yang berbeda dari akun lain.
            </p>
          </div>
          <div>
            <label htmlFor="confirm-password" className={labelClass}>
              Ulangi password baru
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className={`${inputClass} mt-2`}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? 'Menyimpan…' : 'Simpan password'}
          </button>
          {result && (
            <p
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 text-sm ${
                result.kind === 'success'
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {result.kind === 'success' ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <X className="h-4 w-4" aria-hidden="true" />
              )}
              {result.message}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
