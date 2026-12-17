'use client';

import { useState, useEffect, useRef, useCallback, memo, type ChangeEvent, type FormEvent, type ReactElement } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Zap, Smartphone, Lock, Bot, Menu, X, ChevronRight,
  Search, Loader2, AlertCircle, CheckCircle,
  Copy, Check, Clock, AlertTriangle, Info,
  ChevronDown, ChevronUp, RefreshCw, Wifi, WifiOff,
  AlertOctagon, HelpCircle, MessageCircle, Sun, Moon, Sparkles,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

type PairingStatusType =
  | 'pending'
  | 'processing'
  | 'pairing_code'
  | 'connected'
  | 'existing'
  | 'expired'
  | 'failed'
  | 'logged_out'
  | 'stopped';

interface PairingStatusData {
  phone: string;
  status: PairingStatusType | string;
  code?: string | null;
  requestedAt: string;
  updatedAt?: string;
  expiresAt?: string | null;
}

interface PhoneInputProps {
  phone: string;
  onPhoneChange: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
}

interface StatusDisplayProps {
  status: PairingStatusData;
  timeLeft: { seconds: number } | null;
  onCopy: (text: string) => void;
  copied: boolean;
  onRetry: () => Promise<void>;
  retryCount: number;
  checkStatusManually: (silent?: boolean) => Promise<void>;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://api.asuma.my.id').replace(/\/+$/, '');

const STATUS_CONFIG: {
  colors: Record<PairingStatusType, string>;
  texts: Record<PairingStatusType, string>;
  descriptions: Record<PairingStatusType, string>;
} = {
  colors: {
    pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
    processing: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
    pairing_code: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
    connected: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
    existing: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
    expired: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
    failed: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
    logged_out: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800',
    stopped: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800',
  },
  texts: {
    pending: 'Menunggu diproses',
    processing: 'Sedang diproses',
    pairing_code: 'Kode pairing siap!',
    connected: 'Bot terhubung',
    existing: 'Bot sudah ada',
    expired: 'Kode expired',
    failed: 'Gagal',
    logged_out: 'Bot logout',
    stopped: 'Bot dihentikan',
  },
  descriptions: {
    pending: 'Request clone bot Anda sedang dalam antrian. Harap tunggu 1-2 menit.',
    processing: 'Kami sedang menyiapkan kode pairing untuk bot WhatsApp Anda.',
    pairing_code: 'Kode pairing sudah siap! Gunakan kode di bawah untuk menghubungkan bot ke WhatsApp Anda.',
    connected: 'Bot WhatsApp Anda sudah aktif! Nikmati semua fitur Asuma Bot.',
    existing: 'Bot WhatsApp untuk nomor ini sudah terhubung. Tidak perlu clone ulang.',
    expired: 'Kode pairing sudah kadaluwarsa. Silakan request ulang.',
    failed: 'Terjadi kesalahan. Silakan coba lagi atau hubungi support.',
    logged_out: 'Bot WhatsApp Anda logout. Silakan clone ulang.',
    stopped: 'Bot WhatsApp Anda dihentikan. Silakan clone ulang.',
  },
};

const FAQS = [
  { q: 'Apa itu Clone Bot Asuma?', a: 'Clone Bot Asuma adalah layanan yang memungkinkan Anda memiliki bot WhatsApp pribadi dengan cara "meniru" dari bot utama Asuma. Anda bisa menggunakan semua fitur Asuma Bot di nomor WhatsApp Anda sendiri!' },
  { q: 'Bagaimana cara menghubungkan bot?', a: 'Setelah request, Anda akan mendapat kode pairing. Buka WhatsApp → Pengaturan → Perangkat Tertaut → Hubungkan Perangkat → Pilih "Hubungkan dengan nomor telepon" → Masukkan kode pairing → Selesai. Bot akan otomatis terhubung.' },
  { q: 'Apakah bisa pakai WhatsApp Business?', a: 'Ya! Baik WhatsApp Messenger maupun WhatsApp Business, keduanya support untuk pairing kode.' },
  { q: 'Bagaimana cara logout / memutuskan bot?', a: 'Buka WhatsApp → Pengaturan → Perangkat Tertaut → Cari perangkat "Asuma Bot" → Klik Logout.' },
  { q: 'Apakah aman menggunakan Clone Bot?', a: '100% aman! Session Anda terenkripsi ujung ke ujung. Data tidak disimpan di server kami.' },
  { q: 'Berapa lama kode pairing berlaku?', a: 'Kode pairing berlaku 1 menit. Jika expired, request ulang untuk kode baru.' },
];

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-9 h-9" />;

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

const getRawPhone = (formattedPhone: string) => formattedPhone.replace(/\D/g, '');

const validatePhoneNumber = (rawNumber: string) => {
  if (!rawNumber || rawNumber.length < 8) return 'Nomor WhatsApp tidak valid (minimal 8 digit)';
  if (rawNumber.length > 15) return 'Nomor terlalu panjang (maksimal 15 digit)';
  return null;
};

const parseJsonResponse = async (res: Response, fallbackMessage: string) => {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Server mengembalikan respons tidak valid (Status: ${res.status})`);
  }
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || data.message || fallbackMessage);
  }
  return data;
};

const PhoneInput = memo<PhoneInputProps>(({ phone, onPhoneChange, disabled }) => (
  <div className="relative">
    <input
      type="tel"
      value={phone}
      onChange={onPhoneChange}
      placeholder="6281234567890 atau 3112345678"
      className="w-full px-4 py-3.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition"
      disabled={disabled}
      autoComplete="off"
    />
  </div>
));

PhoneInput.displayName = 'PhoneInput';

const StatusDisplay = memo<StatusDisplayProps>(({ status, timeLeft, onCopy, copied, onRetry, retryCount, checkStatusManually }) => {
  const key = status?.status as PairingStatusType;
  const statusColor =
    STATUS_CONFIG.colors[key] ||
    'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800';
  const statusText = STATUS_CONFIG.texts[key] || status?.status;
  const statusDesc = STATUS_CONFIG.descriptions[key] || 'Status tidak diketahui';

  const getStatusIcon = (): ReactElement => {
    const icons: Record<PairingStatusType, ReactElement> = {
      pending: <Loader2 className="w-4 h-4 animate-spin" />,
      processing: <RefreshCw className="w-4 h-4 animate-spin" />,
      pairing_code: <CheckCircle className="w-4 h-4" />,
      connected: <Wifi className="w-4 h-4" />,
      existing: <Bot className="w-4 h-4" />,
      expired: <Clock className="w-4 h-4" />,
      failed: <AlertCircle className="w-4 h-4" />,
      logged_out: <WifiOff className="w-4 h-4" />,
      stopped: <AlertOctagon className="w-4 h-4" />,
    };
    return icons[key] || <Info className="w-4 h-4" />;
  };


  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6"
    >
      <div className={`p-4 rounded-xl border ${statusColor}`}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="font-semibold">{statusText}</span>
          </div>
          {timeLeft && status?.status === 'pairing_code' && (
            <div className="flex items-center gap-1 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30 px-2 py-1 rounded-full">
              <Clock className="w-3 h-3" />
              <span className="text-xs font-mono">{timeLeft.seconds}s</span>
            </div>
          )}
        </div>
        <p className="text-sm mt-2 opacity-80">{statusDesc}</p>
      </div>

      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-500 dark:text-gray-400">Nomor WhatsApp</span>
            <span className="text-gray-800 dark:text-white font-mono">{status.phone}</span>
          </div>

          {status.code && (
            <div className="flex justify-between items-center bg-indigo-50 dark:bg-indigo-900/30 p-3 rounded-lg">
              <span className="text-gray-600 dark:text-gray-300 font-medium">Kode Pairing</span>
              <div className="flex items-center gap-2">
                <span className="text-indigo-700 dark:text-indigo-400 font-mono font-bold text-xl tracking-wider">{status.code}</span>
                <button
                  type="button"
                  onClick={() => onCopy(status.code!)}
                  className="p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-800 rounded-lg transition"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Request dibuat</span>
            <span className="text-gray-600 dark:text-gray-300">{new Date(status.requestedAt).toLocaleString('id-ID')}</span>
          </div>

          {status.updatedAt && (
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Terakhir update</span>
              <span className="text-gray-600 dark:text-gray-300">{new Date(status.updatedAt).toLocaleString('id-ID')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex gap-3">
        {['expired', 'failed', 'logged_out', 'stopped'].includes(status.status) && (
          <button
            type="button"
            onClick={onRetry}
            disabled={retryCount >= 3}
            className="flex-1 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg text-white font-medium text-sm hover:shadow-lg transition disabled:opacity-50"
          >
            Clone Ulang {retryCount > 0 && `(${retryCount}/3)`}
          </button>
        )}
        <button
          type="button"
          onClick={() => checkStatusManually(false)}
          className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300 font-medium text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition"
        >
          Refresh Status
        </button>
      </div>
    </motion.div>
  );
});

StatusDisplay.displayName = 'StatusDisplay';

export default function JadibotPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState<'request' | 'status'>('request');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<PairingStatusData | null>(null);
  const [copied, setCopied] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [timeLeft, setTimeLeft] = useState<{ seconds: number } | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const refreshInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const isChecking = useRef(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const checkStatusManually = useCallback(async (silent = false) => {
    const rawPhone = getRawPhone(phone);
    if (!rawPhone || rawPhone.length < 8) {
      if (!silent) toast.error('Masukkan nomor WhatsApp yang valid (minimal 8 digit)');
      return;
    }
    if (isChecking.current) return;
    isChecking.current = true;
    if (!silent) setLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(`${API_BASE}/api/pairing/status/${encodeURIComponent(rawPhone)}`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await parseJsonResponse(res, 'Gagal cek status');
      setStatus(data.data);

      if (!silent) {
        if (data.data.status === 'connected') {
          toast.success('Bot WhatsApp sudah aktif dan siap digunakan!');
          setAutoRefresh(false);
        } else if (data.data.status === 'pairing_code') {
          toast.success('Kode pairing sudah siap! Ikuti panduan di bawah untuk menghubungkan bot.');
        } else if (data.data.status === 'existing') {
          toast.success('Bot sudah terhubung untuk nomor ini!');
        } else {
          toast.success('Status berhasil diperbarui');
        }
      }
    } catch (error: unknown) {
      if (!silent) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          toast.error('Request timeout. Periksa koneksi internet Anda.');
        } else if (error instanceof Error) {
          toast.error(error.message || 'Gagal cek status. Periksa koneksi internet Anda.');
        } else {
          toast.error('Gagal cek status. Periksa koneksi internet Anda.');
        }
      }
    } finally {
      if (!silent) setLoading(false);
      isChecking.current = false;
    }
  }, [phone]);

  useEffect(() => {
    if (refreshInterval.current) {
      clearInterval(refreshInterval.current);
      refreshInterval.current = null;
    }

    if (autoRefresh && status && ['pending', 'processing', 'pairing_code'].includes(status.status)) {
      refreshInterval.current = setInterval(() => {
        if (!isChecking.current) checkStatusManually(true);
      }, 5000);
    }

    return () => {
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current);
        refreshInterval.current = null;
      }
    };
  }, [autoRefresh, status, checkStatusManually]);

  useEffect(() => {
    if (status?.expiresAt) {
      const updateTimer = () => {
        const expiry = new Date(status.expiresAt!).getTime();
        const now = Date.now();
        const diff = Math.floor((expiry - now) / 1000);

        if (diff <= 0) {
          setTimeLeft(null);
          if (timerInterval.current) {
            clearInterval(timerInterval.current);
            timerInterval.current = null;
          }
          if (status.status === 'pairing_code') checkStatusManually(true);
        } else {
          setTimeLeft({ seconds: diff });
        }
      };

      updateTimer();
      timerInterval.current = setInterval(updateTimer, 1000);

      return () => {
        if (timerInterval.current) {
          clearInterval(timerInterval.current);
          timerInterval.current = null;
        }
      };
    }
    setTimeLeft(null);
  }, [status, checkStatusManually]);

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 15);
    setPhone(cleaned);
    setStatus(null);
    setAutoRefresh(false);
  };

  const submitCloneRequest = async () => {
    const rawPhone = getRawPhone(phone);
    const validationError = validatePhoneNumber(rawPhone);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setLoading(true);
    setStatus(null);
    setAutoRefresh(false);

    const toastId = toast.loading('Memproses request clone bot...');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      const res = await fetch(`${API_BASE}/api/pairing/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: rawPhone }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await parseJsonResponse(res, 'Gagal mengirim request');
      toast.success(data.message, { id: toastId });
      setStatus(data.data);
      setAutoRefresh(true);
      setTimeout(() => {
        const guideElement = document.getElementById('clone-guide');
        if (guideElement) guideElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 500);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        toast.error('Request timeout. Silakan cek koneksi internet Anda.', { id: toastId });
      } else if (error instanceof Error) {
        toast.error(error.message || 'Terjadi kesalahan jaringan. Silakan coba lagi.', { id: toastId });
      } else {
        toast.error('Terjadi kesalahan jaringan. Silakan coba lagi.', { id: toastId });
      }
    } finally {
      setLoading(false);
    }
  };

  const requestClone = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRetryCount(0);
    await submitCloneRequest();
  };

  const handleCheckStatus = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    checkStatusManually(false);
  };

  const handleRetry = async () => {
    if (retryCount >= 3) {
      toast.error('Maksimal percobaan 3 kali. Silakan request ulang nanti.');
      return;
    }
    setRetryCount((prev) => prev + 1);
    await submitCloneRequest();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text) || (() => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    })();
    setCopied(true);
    toast.success('Kode berhasil disalin! Buka WhatsApp dan ikuti panduan pairing.');
    setTimeout(() => setCopied(false), 2000);
  };

  const closeMenu = () => setIsMenuOpen(false);
  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const menuItems = [
    { name: 'Beranda', href: '/', icon: Zap },
    { name: 'Dashboard', href: '/dashboard', icon: Smartphone },
    { name: 'Login', href: '/login', icon: Lock },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-950 dark:to-indigo-950 relative overflow-x-hidden transition-colors duration-300">
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-200/20 dark:bg-indigo-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-200/20 dark:bg-purple-900/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] dark:bg-[radial-gradient(#334155_0.8px,transparent_0.8px)] [background-size:28px_28px] opacity-30" />
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
            onClick={closeMenu}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={false}
        animate={{ x: isMenuOpen ? 0 : -320 }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed top-0 left-0 h-full w-72 bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl shadow-2xl z-50 lg:hidden border-r border-white/20 dark:border-gray-700/50"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg overflow-hidden">
                <Image src="https://cdn.asuma.my.id/2c850e9e664ba0455.jpg" alt="Asuma" width={40} height={40} className="w-full h-full object-cover" unoptimized />
              </div>
              <span className="text-gray-800 dark:text-white font-bold text-xl">Asuma</span>
            </div>
            <button onClick={closeMenu} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition">
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          <div className="space-y-1">
            {menuItems.map((item, idx) => (
              <Link key={idx} href={item.href} onClick={closeMenu}>
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-indigo-50 dark:hover:bg-gray-800 transition group">
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5 text-indigo-500" />
                    <span className="text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{item.name}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-500" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </motion.div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 max-w-5xl relative">
        <nav className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
          scrolled ? 'bg-white/80 dark:bg-gray-950/80 backdrop-blur-md shadow-sm border-b border-gray-200/50 dark:border-gray-800/50' : 'bg-transparent'
        }`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 max-w-5xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Link href="/" onClick={scrollToTop}>
                  <div className="flex items-center gap-2 cursor-pointer">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md overflow-hidden">
                      <Image src="https://cdn.asuma.my.id/2c850e9e664ba0455.jpg" alt="Asuma" width={40} height={40} className="w-full h-full object-cover" unoptimized />
                    </div>
                    <span className="text-gray-800 dark:text-white font-bold text-xl">Asuma</span>
                  </div>
                </Link>
                <div className="hidden sm:flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-900/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-emerald-600 dark:text-emerald-400 text-xs font-medium">Online</span>
                </div>
              </div>

              <div className="hidden lg:flex items-center gap-6">
                {menuItems.map((item, idx) => (
                  <Link key={idx} href={item.href} className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition text-sm font-medium">
                    {item.name}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <ThemeToggle />
                <Link href="/dashboard" className="hidden lg:block">
                  <button className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full text-white text-sm font-semibold shadow-md hover:shadow-lg transition flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    Dashboard
                  </button>
                </Link>
              </div>

              <button onClick={() => setIsMenuOpen(true)} className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
                <Menu className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
          </div>
        </nav>

        <div className="pt-28 sm:pt-32 lg:pt-36 text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm shadow-sm border border-gray-200/50 dark:border-gray-700/50 rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-gray-600 dark:text-gray-300 text-xs tracking-wide">CLONE BOT • WHATSAPP PAIRING CODE</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 bg-clip-text text-transparent">
              Clone Bot Asuma
            </span>
          </h1>

          <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg max-w-2xl mx-auto px-4">
            Dapatkan bot WhatsApp pribadi GRATIS dengan pairing code.<br />
            Clone dari bot utama Asuma, langsung terhubung ke WhatsApp kamu!
          </p>
        </div>

        <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/50 overflow-hidden max-w-2xl mx-auto">
          <div className="flex border-b border-gray-200/50 dark:border-gray-700/50">
            <button
              type="button"
              onClick={() => { setActiveTab('request'); setStatus(null); setAutoRefresh(false); }}
              className={`flex-1 px-4 sm:px-6 py-4 text-sm sm:text-base font-medium transition-all ${
                activeTab === 'request'
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500 bg-indigo-50/30 dark:bg-indigo-900/20'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Bot className="inline w-4 h-4 mr-2" />
              Clone Bot
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('status'); setAutoRefresh(false); }}
              className={`flex-1 px-4 sm:px-6 py-4 text-sm sm:text-base font-medium transition-all ${
                activeTab === 'status'
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500 bg-indigo-50/30 dark:bg-indigo-900/20'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Search className="inline w-4 h-4 mr-2" />
              Cek Status
            </button>
          </div>

          <div className="p-5 sm:p-8">
            <form onSubmit={activeTab === 'request' ? requestClone : handleCheckStatus} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nomor WhatsApp
                </label>
                <PhoneInput phone={phone} onPhoneChange={handlePhoneChange} disabled={loading} />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Masukkan nomor dengan kode negara. Contoh: 6281234567890 (Indonesia) atau 3112345678 (Belanda)
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl font-semibold text-white hover:shadow-lg hover:shadow-indigo-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
                ) : (
                  <>
                    {activeTab === 'request' ? <Bot className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                    {activeTab === 'request' ? 'Dapatkan Kode Pairing' : 'Cek Status Bot'}
                  </>
                )}
              </button>
            </form>

            {status && ['pending', 'processing', 'pairing_code'].includes(status.status) && (
              <div className="mt-4 flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <div className="flex items-center gap-2">
                  <RefreshCw className={`w-4 h-4 text-gray-500 ${autoRefresh ? 'animate-spin' : ''}`} />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Auto refresh status</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    autoRefresh ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {autoRefresh ? 'ON' : 'OFF'}
                </button>
              </div>
            )}

            {status && (
              <StatusDisplay
                status={status}
                timeLeft={timeLeft}
                onCopy={copyToClipboard}
                copied={copied}
                onRetry={handleRetry}
                retryCount={retryCount}
                checkStatusManually={checkStatusManually}
              />
            )}
          </div>
        </div>

        <div id="clone-guide" className="mt-8 max-w-2xl mx-auto scroll-mt-24">
          <button
            type="button"
            onClick={() => setShowGuide(!showGuide)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800"
          >
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-500" />
              <span className="font-semibold text-gray-800 dark:text-white">📖 Panduan Lengkap Clone Bot WhatsApp</span>
            </div>
            {showGuide ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
          </button>

          {showGuide && (
            <div className="mt-3 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl border border-white/30 dark:border-gray-700/50 p-5 space-y-5">
              <div>
                <h3 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <Bot className="w-5 h-5 text-indigo-500" />
                  Cara Mendapatkan & Menggunakan Kode Pairing
                </h3>
                <div className="space-y-3">
                  {[
                    { step: 1, title: 'Masukkan nomor WhatsApp', desc: 'Masukkan nomor lengkap dengan kode negara (contoh: 6281234567890)' },
                    { step: 2, title: 'Klik "Dapatkan Kode Pairing"', desc: 'Tunggu proses hingga kode pairing muncul (biasanya 10-30 detik)' },
                    { step: 3, title: 'Salin kode pairing', desc: 'Klik tombol copy untuk menyalin kode 8 digit yang muncul' },
                    { step: 4, title: 'Buka WhatsApp', desc: 'Buka aplikasi WhatsApp di HP (Messenger atau Business sama-sama bisa)' },
                    { step: 5, title: 'Hubungkan perangkat', desc: 'Masuk ke Pengaturan → Perangkat Tertaut → Hubungkan Perangkat' },
                    { step: 6, title: 'Pilih metode pairing', desc: 'Pilih "Hubungkan dengan nomor telepon" (bukan scan QR code)' },
                    { step: 7, title: 'Masukkan kode', desc: 'Ketik atau paste kode pairing yang sudah disalin → tekan Berikutnya' },
                    { step: 8, title: 'Selesai!', desc: 'Bot akan otomatis terhubung. Selamat, bot WhatsApp pribadi Anda sudah aktif!' },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                        {item.step}
                      </div>
                      <div>
                        <span className="font-medium text-gray-800 dark:text-white text-sm">{item.title}</span>
                        <p className="text-gray-500 dark:text-gray-400 text-xs">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h3 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                  <WifiOff className="w-5 h-5 text-red-500" />
                  Cara Memutuskan Bot (Logout)
                </h3>
                <div className="space-y-3">
                  {[
                    { step: 1, desc: 'Buka aplikasi WhatsApp di HP kamu' },
                    { step: 2, desc: 'Masuk ke Pengaturan (Settings)' },
                    { step: 3, desc: 'Pilih Perangkat Tertaut (Linked Devices)' },
                    { step: 4, desc: 'Cari perangkat "Asuma Bot" atau nama bot lainnya' },
                    { step: 5, desc: 'Klik Logout untuk memutuskan koneksi bot' },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-3">
                      <div className="flex-shrink-0 w-5 h-5 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center text-red-500 text-xs font-bold">
                        {item.step}
                      </div>
                      <span className="text-gray-600 dark:text-gray-300 text-sm">{item.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700 bg-emerald-50/50 dark:bg-emerald-900/20 rounded-lg p-3">
                <h3 className="font-bold text-emerald-700 dark:text-emerald-400 text-sm mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Catatan Penting
                </h3>
                <ul className="space-y-1 text-xs text-emerald-700 dark:text-emerald-400">
                  <li>✓ WhatsApp Messenger dan WhatsApp Business SAMA-SAMA SUPPORT pairing kode</li>
                  <li>✓ Kode pairing berlaku 1 MENIT, gunakan segera setelah muncul</li>
                  <li>✓ Satu kode pairing hanya bisa digunakan sekali</li>
                  <li>✓ Bot akan tetap online meskipun HP kamu mati (Multi-Device)</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 max-w-2xl mx-auto">
          <div className="bg-amber-50/60 dark:bg-amber-900/20 backdrop-blur-sm rounded-xl p-4 border border-amber-200 dark:border-amber-800">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-amber-800 dark:text-amber-400 text-sm">⚠️ Catatan Penggunaan</h4>
                <ul className="mt-2 space-y-1 text-sm text-amber-700 dark:text-amber-300">
                  <li>• Gunakan dengan wajar, hindari spam atau aktivitas berlebihan</li>
                  <li>• Jika nomor WhatsApp terblokir karena spam, itu di luar kendali kami</li>
                  <li>• Kami tidak bertanggung jawab atas penyalahgunaan layanan ini</li>
                  <li>• Bot hanya untuk penggunaan pribadi, tidak untuk dijual kembali</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5 mt-8 max-w-2xl mx-auto">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-5 border border-indigo-100 dark:border-indigo-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl flex items-center justify-center">
                <Lock className="w-5 h-5 text-indigo-500" />
              </div>
              <h3 className="font-bold text-gray-800 dark:text-white">Session Terenkripsi</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Data session Anda dienkripsi ujung ke ujung dan tidak disimpan di server kami. Keamanan prioritas utama.</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl p-5 border border-emerald-100 dark:border-emerald-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl flex items-center justify-center">
                <Bot className="w-5 h-5 text-emerald-500" />
              </div>
              <h3 className="font-bold text-gray-800 dark:text-white">Multi-Device Support</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Menggunakan teknologi WhatsApp Multi-Device, bot tetap online meskipun HP mati atau tidak terkoneksi internet.</p>
          </div>
        </div>

        <div className="mt-10 max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Pertanyaan Umum</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Yang sering ditanyakan tentang Clone Bot Asuma</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl border border-white/30 dark:border-gray-700/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
                >
                  <span className="font-medium text-gray-800 dark:text-white">{faq.q}</span>
                  {expandedFaq === idx ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                <AnimatePresence>
                  {expandedFaq === idx && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-5 pb-4"
                    >
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 max-w-2xl mx-auto text-center">
          <div className="bg-gray-50/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-5">
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
              😕 Masih bingung atau butuh bantuan?
            </p>
            <button
              type="button"
              onClick={() => window.open('https://wa.me/6283113264512', '_blank')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white font-medium text-sm hover:shadow-lg transition"
            >
              <MessageCircle className="w-4 h-4" />
              Hubungi Support 24/7
            </button>
          </div>
        </div>

        <footer className="border-t border-gray-200/50 dark:border-gray-800/50 pt-8 pb-6 mt-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center overflow-hidden">
                <Image src="https://cdn.asuma.my.id/2c850e9e664ba0455.jpg" alt="Logo" width={32} height={32} className="w-full h-full object-cover" unoptimized />
              </div>
              <span className="text-gray-600 dark:text-gray-400 text-sm">© 2026 Asuma Bot</span>
            </div>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => window.open('https://wa.me/6283113264512', '_blank')}
                className="text-gray-400 text-xs hover:text-indigo-500 dark:hover:text-indigo-400 transition"
              >
                Need Help?
              </button>
              <span className="text-gray-300 dark:text-gray-700">•</span>
              <span className="text-gray-400 text-xs">Pairing Code • Multi-Device</span>
            </div>
          </div>
        </footer>
      </div>

      <Toaster position="top-center" />
    </div>
  );
}
