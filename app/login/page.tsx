'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Smartphone, KeyRound } from 'lucide-react';
import { AuthShell, authButton, authFocus, authInput, authLabel } from '@/components/AuthShell';
import { setToken } from '@/lib/auth';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [method, setMethod] = useState<'password' | 'otp'>('password');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (method === 'password') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: phone.trim(), password }),
        });
        
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error(`Server memberikan respons yang tidak terduga (status ${res.status}). Silakan coba lagi nanti.`);
        }
        
        const data = await res.json();
        if (!data.success) throw new Error(data.error || data.message || 'Proses masuk gagal. Silakan coba lagi.');
        
        const token = data.token || (data.data && data.data.token);
        if (!token) throw new Error('Token masuk tidak diterima dari server. Silakan coba lagi.');
        
        setToken(token);
        router.push('/dashboard');
        
      } else {
        if (!otpSent) {
          const res = await fetch('/api/auth/request-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone }),
          });
          
          const contentType = res.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
              throw new Error(`Server memberikan respons yang tidak terduga (status ${res.status}). Silakan coba lagi nanti.`);
          }
          
          const data = await res.json();
          if (!data.success) throw new Error(data.error || data.message || 'Kode OTP gagal dikirim. Silakan coba lagi.');
          
          setOtpSent(true);
          setIsLoading(false);
          return;
          
        } else {
          const res = await fetch('/api/auth/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, otp }),
          });
          
          const contentType = res.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
              throw new Error(`Server memberikan respons yang tidak terduga (status ${res.status}). Silakan coba lagi nanti.`);
          }
          
          const data = await res.json();
          if (!data.success) throw new Error(data.error || data.message || 'Kode OTP tidak valid.');
          
          const token = data.token || (data.data && data.data.token);
          if (!token) throw new Error('Token masuk tidak diterima dari server. Silakan coba lagi.');

          setToken(token);
          router.push('/dashboard');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan. Silakan coba lagi.');
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Masuk ke"
      accent="Asuma"
      subcopy="Akses bot, dashboard, chat, dan simulator trading dari satu akun."
      footer={
        <p>
          Belum punya akun?{' '}
          <Link href="/register" className={`font-semibold text-[var(--accent-text)] ${authFocus}`}>
            Daftar
          </Link>
        </p>
      }
    >
      <div
        role="tablist"
        aria-label="Cara masuk"
        className="relative mb-6 flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={method === 'password'}
          onClick={() => { setMethod('password'); setOtpSent(false); setError(''); }}
          className={`relative z-10 flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors ${authFocus} ${method === 'password' ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
        >
          <KeyRound className="h-4 w-4" aria-hidden /> Password
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={method === 'otp'}
          onClick={() => { setMethod('otp'); setOtpSent(false); setError(''); }}
          className={`relative z-10 flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors ${authFocus} ${method === 'otp' ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
        >
          <Smartphone className="h-4 w-4" aria-hidden /> Kode OTP
        </button>
        <div
          aria-hidden
          className={`absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-full bg-[var(--accent-solid)] shadow-[0_10px_24px_-10px_rgb(37_99_235/0.7)] transition-all duration-300 ease-out motion-reduce:transition-none ${method === 'password' ? 'left-1' : 'left-[calc(50%+2px)]'}`}
        />
      </div>

      <form onSubmit={handleLogin} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="login-identifier" className={authLabel}>
            {method === 'password' ? 'Nomor WhatsApp atau username' : 'Nomor WhatsApp'}
          </label>
          <input
            id="login-identifier"
            type="text"
            autoComplete="username"
            inputMode={method === 'otp' ? 'numeric' : undefined}
            placeholder={method === 'password' ? '62812... atau username' : '62812...'}
            value={phone}
            onChange={(e) => setPhone(method === 'otp' ? e.target.value.replace(/\D/g, '') : e.target.value)}
            className={authInput}
            required
          />
        </div>

        {method === 'password' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2 overflow-hidden">
            <label htmlFor="login-password" className={authLabel}>Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={authInput}
              required
            />
          </motion.div>
        )}

        {method === 'otp' && otpSent && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2 overflow-hidden">
            <label htmlFor="login-otp" className={authLabel}>Kode verifikasi</label>
            <input
              id="login-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="------"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              maxLength={6}
              className={`${authInput} text-center font-[family-name:var(--font-jetbrains)] text-xl tracking-[0.5em]`}
              required
            />
            <p className="pt-1 text-center text-xs text-[var(--muted)]">Kode telah dikirim ke WhatsApp kamu.</p>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            role="alert"
            className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm font-medium text-red-600 dark:text-red-400"
          >
            {error.replace(/_/g, ' ')}
          </motion.div>
        )}

        <button type="submit" disabled={isLoading} className={authButton}>
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : method === 'otp' && !otpSent ? (
            'Kirim kode OTP'
          ) : method === 'otp' ? (
            'Masuk'
          ) : (
            'Masuk'
          )}
        </button>
      </form>
    </AuthShell>
  );
}
