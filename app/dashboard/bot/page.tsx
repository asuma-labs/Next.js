'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bot,
  CheckCircle,
  Copy,
  Key,
  Power,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { Badge, Button, Input, PageHeader, Panel } from '@/components/ui';
import { apiFetch, isUnauthorized } from '@/lib/auth';

const display = 'font-[family-name:var(--font-archivo)]';
const mono = 'font-[family-name:var(--font-jetbrains)]';

type BotStatus = 'none' | 'pairing' | 'connected' | 'disconnected' | 'stopped';

type BotData = {
  status: BotStatus;
  botNumber: string | null;
  pairingCode: string | null;
  codeExpiresAt: string | null;
  cooldownUntil: string | null;
  quota: { used: number; limit: number };
  codeTtlSeconds: number;
  cooldownSeconds: number;
  maxRuntimeHours: number;
  pairingEnabled: boolean;
};

function secondsUntil(iso: string | null, nowMs: number): number {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - nowMs) / 1000));
}

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function BotPage() {
  const [data, setData] = useState<BotData | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendDown, setBackendDown] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pairing, setPairing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const mounted = useRef(true);

  const loadStatus = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const res = await apiFetch('/api/bot/status');
      if (!mounted.current) return;
      if (res?.success && res.data) {
        setData(res.data as BotData);
        setBackendDown(false);
        setUnauthorized(false);
      } else {
        setBackendDown(true);
      }
    } catch (err) {
      if (!mounted.current) return;
      if (isUnauthorized(err)) setUnauthorized(true);
      else setBackendDown(true);
    } finally {
      if (mounted.current && !quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    loadStatus();
    return () => {
      mounted.current = false;
    };
  }, [loadStatus]);

  useEffect(() => {
    if (data?.status !== 'pairing') return;
    const timer = setInterval(() => loadStatus(true), 3000);
    return () => clearInterval(timer);
  }, [data?.status, loadStatus]);

  useEffect(() => {
    if (!data?.codeExpiresAt && !data?.cooldownUntil) return;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [data?.codeExpiresAt, data?.cooldownUntil]);

  const status: BotStatus = data?.status ?? 'none';
  const codeSeconds = secondsUntil(data?.codeExpiresAt ?? null, nowMs);
  const cooldownSeconds = secondsUntil(data?.cooldownUntil ?? null, nowMs);
  const canPair =
    !loading &&
    !backendDown &&
    !unauthorized &&
    !pairing &&
    status !== 'connected' &&
    status !== 'pairing' &&
    cooldownSeconds === 0 &&
    (data?.pairingEnabled ?? true);

  const startPairing = async () => {
    const digits = phone.replace(/\D/g, '');
    if (!/^[1-9]\d{8,14}$/.test(digits)) {
      setPhoneError('Nomor tidak valid. Gunakan format internasional tanpa tanda +, contohnya 62812xxxxxxx.');
      return;
    }
    setPhoneError('');
    setError('');
    setNotice('');
    setPairing(true);
    try {
      const res = await apiFetch('/api/bot/pair', {
        method: 'POST',
        body: JSON.stringify({ phone: digits }),
      });
      if (!mounted.current) return;
      if (res?.success && res.data) {
        setData(res.data as BotData);
        setBackendDown(false);
        if (res.data.status === 'connected') {
          setNotice('Bot sudah terhubung dengan nomor akun kamu.');
        }
      } else {
        setError(res?.message || 'Kode pairing belum dapat dibuat. Coba lagi nanti.');
        loadStatus(true);
      }
    } catch (err) {
      if (!mounted.current) return;
      if (isUnauthorized(err)) setUnauthorized(true);
      else setError('Server bot belum dapat dihubungi. Coba lagi nanti.');
    } finally {
      if (mounted.current) setPairing(false);
    }
  };

  const disconnect = async () => {
    setError('');
    setNotice('');
    setDisconnecting(true);
    try {
      const res = await apiFetch('/api/bot/disconnect', { method: 'POST', body: '{}' });
      if (!mounted.current) return;
      if (res?.success && res.data) {
        setData(res.data as BotData);
        setConfirmDisconnect(false);
        setNotice('Bot diputuskan dan sesi penautannya dihapus dari server.');
      } else {
        setError(res?.message || 'Bot belum dapat diputuskan. Coba lagi nanti.');
      }
    } catch (err) {
      if (!mounted.current) return;
      if (isUnauthorized(err)) setUnauthorized(true);
      else setError('Server bot belum dapat dihubungi. Coba lagi nanti.');
    } finally {
      if (mounted.current) setDisconnecting(false);
    }
  };

  const copyCode = async () => {
    if (!data?.pairingCode) return;
    try {
      await navigator.clipboard.writeText(data.pairingCode.replace(/-/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const badge = backendDown ? (
    <Badge tone="danger">Backend belum siap</Badge>
  ) : unauthorized ? (
    <Badge tone="warning">Perlu login</Badge>
  ) : loading ? (
    <Badge tone="neutral">Memuat status</Badge>
  ) : status === 'connected' ? (
    <Badge tone="success">Terhubung</Badge>
  ) : status === 'pairing' ? (
    <Badge tone="warning">Menunggu tautan</Badge>
  ) : status === 'stopped' ? (
    <Badge tone="neutral">Berhenti otomatis</Badge>
  ) : (
    <Badge tone="neutral">Belum terhubung</Badge>
  );

  return (
    <div className="w-full space-y-6 pb-10">
      <div className="border-b border-[var(--border)] pb-6">
        <PageHeader
          title={
            <>
              <Bot className="h-6 w-6 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              Bot
              {badge}
            </>
          }
          description="Tautkan nomor WhatsApp akun kamu sebagai bot Asuma dengan kode pairing. Satu akun hanya dapat menjalankan satu instance bot."
          action={
            <Button
              variant="secondary"
              onClick={() => loadStatus()}
              disabled={loading}
              className="shrink-0"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Muat ulang status
            </Button>
          }
        />
      </div>

      {unauthorized && (
        <div role="alert" className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--text)]">
          Sesi login berakhir. <Link href="/login" className="font-semibold text-[var(--accent-text)] underline">Login lagi</Link> untuk menautkan bot.
        </div>
      )}
      {backendDown && !unauthorized && (
        <div role="alert" className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--text)]">
          Layanan penautan bot belum dapat dihubungi dari halaman ini. Status bot belum dapat ditampilkan dan kode pairing belum dapat dibuat.
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium leading-relaxed text-red-700 dark:text-red-400">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-medium leading-relaxed text-emerald-700 dark:text-emerald-400">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel className="p-4 sm:p-5">
            <h2 className={`${display} flex items-center gap-2 text-lg font-bold text-[var(--text)]`}>
              <Smartphone className="h-5 w-5 text-[var(--accent-text)]" />
              Tautkan perangkat
            </h2>

            {loading && !data ? (
              <p className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
                <RefreshCw className="h-4 w-4 animate-spin" /> Memuat status bot...
              </p>
            ) : status === 'connected' ? (
              <div className="mt-5 flex flex-col items-center gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 sm:flex-row sm:items-start">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <h3 className="font-bold text-emerald-700 dark:text-emerald-400">Bot terhubung</h3>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    Nomor {data?.botNumber || 'akun kamu'} aktif sebagai bot Asuma.
                    Bot berhenti otomatis setelah {data?.maxRuntimeHours ?? 6} jam berjalan dan dapat disambungkan lagi dari halaman ini.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2 sm:justify-start">
                    {confirmDisconnect ? (
                      <>
                        <Button variant="danger" onClick={disconnect} disabled={disconnecting}>
                          <Power className="h-4 w-4" aria-hidden="true" />
                          {disconnecting ? 'Memutuskan...' : 'Ya, putuskan dan hapus sesi'}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => setConfirmDisconnect(false)}
                          disabled={disconnecting}
                        >
                          Batal
                        </Button>
                      </>
                    ) : (
                      <Button variant="danger" onClick={() => setConfirmDisconnect(true)}>
                        <Power className="h-4 w-4" aria-hidden="true" /> Putuskan bot
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ) : status === 'pairing' ? (
              <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center">
                <div className="flex w-full flex-col items-center space-y-5">
                  {data?.pairingCode ? (
                    <>
                      <div className={`${mono} flex h-16 max-w-full items-center justify-center overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 text-2xl font-bold tracking-[0.2em] text-[var(--text)] sm:px-8`}>
                        {data.pairingCode}
                      </div>
                      <Button variant="secondary" onClick={copyCode}>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        {copied ? 'Kode tersalin' : 'Salin kode'}
                      </Button>
                    </>
                  ) : (
                    <p className="flex items-center gap-2 text-sm font-medium text-[var(--muted)]">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Menyiapkan kode pairing...
                    </p>
                  )}
                  <div className="max-w-md space-y-2">
                    <p className="text-sm font-bold text-[var(--text)]">Masukkan kode pairing di WhatsApp</p>
                    <p className="text-xs leading-relaxed text-[var(--muted)]">
                      Buka WhatsApp, masuk ke Perangkat tertaut, pilih Tautkan dengan nomor telepon,
                      lalu masukkan kode 8 karakter ini.
                      {codeSeconds > 0 && <> Kode berlaku {formatCountdown(codeSeconds)} lagi.</>}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--muted)]">
                      Halaman ini memeriksa status otomatis. Jangan bagikan kode pairing ke siapa pun.
                    </p>
                  </div>
                  <Button variant="secondary" onClick={disconnect} disabled={disconnecting} className="px-6">
                    {disconnecting ? 'Membatalkan...' : 'Batalkan penautan'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {status === 'stopped' && (
                  <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm leading-relaxed text-[var(--muted)]">
                    Bot berhenti otomatis setelah mencapai batas waktu berjalan.
                    Sambungkan lagi dengan nomor yang sama; bila sesi masih tersimpan, bot terhubung tanpa kode baru.
                  </p>
                )}
                <div className="space-y-2">
                  <label htmlFor="bot-phone" className="block text-sm font-semibold text-[var(--text)]">
                    Nomor WhatsApp akun kamu
                  </label>
                  <Input
                    id="bot-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="628123456789"
                    value={phone}
                    disabled={!canPair}
                    aria-invalid={phoneError ? true : undefined}
                    aria-describedby={phoneError ? 'bot-phone-error' : 'bot-phone-help'}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/\D/g, ''));
                      setPhoneError('');
                    }}
                    className={`${mono} h-12 max-w-md px-4`}
                  />
                  {phoneError ? (
                    <p id="bot-phone-error" role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                      {phoneError}
                    </p>
                  ) : (
                    <p id="bot-phone-help" className="text-xs leading-relaxed text-[var(--muted)]">
                      Format internasional tanpa tanda +. Nomor harus sama dengan nomor WhatsApp yang terdaftar di akun Asuma kamu.
                    </p>
                  )}
                </div>
                <Button size="lg" onClick={startPairing} disabled={!canPair} className="w-full sm:w-auto">
                  <Key className="h-4 w-4" />
                  {pairing
                    ? 'Menyiapkan kode...'
                    : cooldownSeconds > 0
                      ? `Tunggu ${formatCountdown(cooldownSeconds)} untuk kode berikutnya`
                      : data && !data.pairingEnabled
                        ? 'Penautan dinonaktifkan sementara'
                        : 'Minta kode pairing'}
                </Button>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel className="space-y-4 p-4 sm:p-5">
            <h2 className={`${display} flex items-center gap-2 text-lg font-bold text-[var(--text)]`}>
              <ShieldCheck className="h-5 w-5 text-[var(--accent-text)]" />
              Aturan penautan
            </h2>
            <ul className="space-y-3 text-sm leading-relaxed text-[var(--muted)]">
              <li>Satu akun Asuma hanya dapat menjalankan satu instance bot.</li>
              <li>Hanya nomor WhatsApp yang terdaftar di akun kamu yang dapat ditautkan.</li>
              <li>Kode pairing berlaku {Math.round((data?.codeTtlSeconds ?? 180) / 60)} menit, lalu penautan dibatalkan otomatis.</li>
              <li>Permintaan kode berikutnya menunggu jeda {Math.round((data?.cooldownSeconds ?? 300) / 60)} menit.</li>
              <li>Bot berhenti otomatis setelah {data?.maxRuntimeHours ?? 6} jam berjalan.</li>
              {data && (
                <li>Kuota server saat ini: {data.quota.used} dari {data.quota.limit} instance aktif.</li>
              )}
              <li>Memutuskan bot menghapus sesi penautannya dari server Asuma.</li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
