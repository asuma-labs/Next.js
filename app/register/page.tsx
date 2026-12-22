'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Terminal, Check, X } from 'lucide-react';
import { setToken } from '@/lib/auth';
import { motion } from 'motion/react';

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[#2563EB] focus:border-transparent outline-none transition-all';
const labelCls = 'text-sm font-medium block text-[var(--muted)]';

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error(`Server lagi bermasalah (status ${res.status}). Coba lagi sebentar ya.`);
  }
  const data = await res.json();
  if (!res.ok || data.success === false) {
    const err = new Error(data.error || data.message || 'Ada yang salah, coba lagi ya.') as Error & {
      code?: string;
    };
    err.code = data.code || data.error_code;
    throw err;
  }
  return data;
}

export default function RegisterPage() {
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [usernameState, setUsernameState] = useState<
    'idle' | 'checking' | 'available' | 'taken'
  >('idle');
  const [usernameReason, setUsernameReason] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const router = useRouter();
  const checkSeq = useRef(0);

  // Cek username real-time, debounce 400ms
  useEffect(() => {
    const u = username.trim().toLowerCase();
    if (!u) {
      setUsernameState('idle');
      setUsernameReason('');
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(u)) {
      setUsernameState('taken');
      setUsernameReason('3-20 karakter, huruf kecil, angka, atau garis bawah.');
      return;
    }
    setUsernameState('checking');
    const seq = ++checkSeq.current;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-username/${encodeURIComponent(u)}`);
        const data = await res.json();
        if (seq !== checkSeq.current) return;
        const available = data.available ?? data.data?.available;
        if (available) {
          setUsernameState('available');
          setUsernameReason('');
        } else {
          setUsernameState('taken');
          setUsernameReason(data.reason || data.message || 'Username sudah dipakai.');
        }
      } catch {
        if (seq === checkSeq.current) setUsernameState('idle');
      }
    }, 400);
    return () => clearTimeout(t);
  }, [username]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const requestOtp = async () => {
    await postJson('/api/auth/register/request-otp', {
      phone,
      username: username.trim().toLowerCase(),
    });
    setCooldown(60);
  };

  const handleForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAlreadyRegistered(false);
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi password nggak sama.');
      return;
    }
    if (usernameState === 'taken') {
      setError(usernameReason || 'Username belum bisa dipakai.');
      return;
    }
    setIsLoading(true);
    try {
      await requestOtp();
      setStep('otp');
    } catch (err: any) {
      const msg = String(err.message || '');
      if (err.code === 'already_registered' || /sudah terdaftar|sudah punya akun/i.test(msg)) {
        setAlreadyRegistered(true);
      }
      setError(msg.replace(/_/g, ' '));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || isLoading) return;
    setError('');
    setIsLoading(true);
    try {
      await requestOtp();
    } catch (err: any) {
      setError(String(err.message || 'Gagal kirim ulang kode.').replace(/_/g, ' '));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const data = await postJson('/api/auth/register/verify', {
        phone,
        username: username.trim().toLowerCase(),
        password,
        otp,
      });
      const token = data.token || data.data?.token;
      if (!token) throw new Error('Token login nggak diterima dari server.');
      setToken(token);
      router.push('/dashboard');
    } catch (err: any) {
      setError(String(err.message || 'Kode nggak cocok.').replace(/_/g, ' '));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[400px] flex flex-col gap-8 relative z-10"
      >
        <div className="flex flex-col gap-2 relative">
          <Link
            href="/"
            className="absolute -top-12 left-0 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Kembali
          </Link>
          <div className="w-12 h-12 bg-[#2563EB] text-white rounded-2xl flex items-center justify-center font-bold text-xl mb-2 shadow-lg">
            <Terminal strokeWidth={2.5} className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-archivo)]">
            Daftar akun
          </h1>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 shadow-black/20">
          {step === 'form' ? (
            <form onSubmit={handleForm} className="space-y-5">
              <div className="space-y-1.5">
                <label className={labelCls}>Nomor WhatsApp</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="62812..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className={inputCls}
                  required
                />
                <p className="text-xs text-[var(--muted)]">Kode verifikasi dikirim ke nomor ini.</p>
              </div>

              <div className="space-y-1.5">
                <label className={labelCls}>Username</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="nama_kamu"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    maxLength={20}
                    className={`${inputCls} pr-11`}
                    required
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {usernameState === 'checking' && (
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--muted)]" />
                    )}
                    {usernameState === 'available' && <Check className="w-4 h-4 text-[#0ecb81]" />}
                    {usernameState === 'taken' && <X className="w-4 h-4 text-[#f6465d]" />}
                  </span>
                </div>
                {usernameState === 'available' && (
                  <p className="text-xs text-[#0ecb81]">Username tersedia.</p>
                )}
                {usernameState === 'taken' && usernameReason && (
                  <p className="text-xs text-[#f6465d]">{usernameReason}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className={labelCls}>Password</label>
                <input
                  type="password"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className={labelCls}>Ulangi password</label>
                <input
                  type="password"
                  placeholder="Ketik lagi passwordnya"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm font-medium">
                  {error}
                  {alreadyRegistered && (
                    <>
                      {' '}
                      <Link href="/login" className="underline font-semibold">
                        Masuk aja di sini
                      </Link>
                      .
                    </>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || usernameState === 'checking'}
                className="w-full h-12 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Kirim kode verifikasi'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-5">
              <p className="text-sm text-[var(--muted)]">
                Kode 6 digit sudah dikirim ke WhatsApp <span className="text-[var(--text)] font-medium">{phone}</span>.
                Masukkan di bawah buat menyelesaikan pendaftaran @{username.trim().toLowerCase()}.
              </p>
              <div className="space-y-1.5">
                <label className={labelCls}>Kode verifikasi</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="------"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  autoFocus
                  className={`${inputCls} text-center tracking-[0.5em] font-[family-name:var(--font-jetbrains)] text-xl`}
                  required
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full h-12 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Selesai daftar'}
              </button>

              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => { setStep('form'); setError(''); setOtp(''); }}
                  className="text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                >
                  Ganti data
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || isLoading}
                  className="text-[var(--accent-text)] font-medium disabled:opacity-50"
                >
                  {cooldown > 0 ? `Kirim ulang (${cooldown} dtk)` : 'Kirim ulang kode'}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-sm text-[var(--muted)] text-center">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-[var(--accent-text)] font-medium">
            Masuk
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
