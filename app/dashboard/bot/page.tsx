'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot,
  QrCode,
  RefreshCw,
  Power,
  Key,
  CheckCircle,
  Hash,
  Smartphone,
  Sliders,
} from 'lucide-react';
import { Badge } from '@/components/ui';

const display = 'font-[family-name:var(--font-archivo)]';
const mono = 'font-[family-name:var(--font-jetbrains)]';
const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';
const card =
  'rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5';

function Toggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
      <div className="min-w-0 space-y-0.5">
        <span className="block text-sm font-semibold text-[var(--text)]">{label}</span>
        <span className="block text-xs leading-relaxed text-[var(--muted)]">{description}</span>
      </div>
      <button
        type="button"
        aria-pressed={value}
        aria-label={label}
        onClick={() => onChange(!value)}
        className={`relative flex h-11 w-12 shrink-0 items-center rounded-full transition-colors ${focusRing}`}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 rounded-full transition-colors ${
            value ? 'bg-[var(--accent-strong)]' : 'bg-[var(--border)]'
          }`}
        />
        <motion.span
          layout
          className="absolute mx-1 h-5 w-5 rounded-full bg-white"
          animate={{ x: value ? 20 : 0 }}
        />
      </button>
    </div>
  );
}

export default function BotConfigPage() {
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [pairingMethod, setPairingMethod] = useState<'qr' | 'code'>('qr');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [pairingCode, setPairingCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [qrLoaded, setQrLoaded] = useState(false);

  const [prefix, setPrefix] = useState('!');
  const [autoDownloader, setAutoDownloader] = useState(true);
  const [welcomeMessage, setWelcomeMessage] = useState(true);
  const [selfMode, setSelfMode] = useState(false);

  const startConnecting = () => {
    if (pairingMethod === 'code' && !phoneNumber) {
      setPhoneError('Isi nomor WhatsApp terlebih dahulu.');
      return;
    }
    setPhoneError('');

    setIsGenerating(true);
    setConnectionStatus('connecting');

    setTimeout(() => {
      setIsGenerating(false);
      if (pairingMethod === 'code') {
        const generated = Math.random().toString(36).substring(2, 10).toUpperCase();
        setPairingCode(generated);
      } else {
        setQrLoaded(true);
      }
    }, 1500);
  };

  const simulateConnected = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setConnectionStatus('connected');
    }, 2000);
  };

  const disconnectBot = () => {
    setConnectionStatus('disconnected');
    setPairingCode('');
    setQrLoaded(false);
  };

  return (
    <div className="w-full space-y-6 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h1 className={`${display} flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[var(--text)] md:text-3xl`}>
            <Bot className="h-6 w-6 shrink-0 text-[var(--accent-text)]" />
            Bot WhatsApp
            <Badge tone="warning">Simulasi</Badge>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
            Penautan bot hanya tersedia setelah login untuk mencegah penyalahgunaan.
            Backend pairing belum tersambung, sehingga alur penautan perangkat di
            halaman ini masih simulasi dan belum terhubung ke WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {connectionStatus === 'connected' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Terhubung (simulasi)
            </span>
          )}
          {connectionStatus === 'connecting' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-sm font-semibold text-amber-700 dark:text-amber-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
              Menunggu tautan
            </span>
          )}
          {connectionStatus === 'disconnected' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold text-[var(--muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--muted)]" />
              Belum terhubung
            </span>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6 lg:col-span-2"
        >
          <div className={card}>
            <h2 className={`${display} flex items-center gap-2 text-lg font-bold text-[var(--text)]`}>
              <Smartphone className="h-5 w-5 text-[var(--accent-text)]" />
              Tautkan perangkat
            </h2>
            <p className="mb-6 mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
              Pilih metode penautan: kode QR atau kode pairing. Keduanya masih simulasi.
            </p>

            <AnimatePresence mode="wait">
              {connectionStatus === 'disconnected' && (
                <motion.div
                  key="disconnected"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid w-full max-w-md grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1">
                    <button
                      type="button"
                      aria-pressed={pairingMethod === 'qr'}
                      onClick={() => setPairingMethod('qr')}
                      className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors ${focusRing} ${
                        pairingMethod === 'qr'
                          ? 'bg-[var(--accent-strong)] text-white hover:bg-[var(--accent-strong-hover)]'
                          : 'text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                      }`}
                    >
                      <QrCode className="h-4 w-4 shrink-0" /> Kode QR
                    </button>
                    <button
                      type="button"
                      aria-pressed={pairingMethod === 'code'}
                      onClick={() => setPairingMethod('code')}
                      className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors ${focusRing} ${
                        pairingMethod === 'code'
                          ? 'bg-[var(--accent-strong)] text-white hover:bg-[var(--accent-strong-hover)]'
                          : 'text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                      }`}
                    >
                      <Key className="h-4 w-4 shrink-0" /> Kode pairing
                    </button>
                  </div>

                  {pairingMethod === 'code' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-2"
                    >
                      <label htmlFor="bot-phone" className="block text-sm font-semibold text-[var(--text)]">
                        Nomor WhatsApp
                      </label>
                      <input
                        id="bot-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="628123456789"
                        value={phoneNumber}
                        aria-invalid={phoneError ? true : undefined}
                        aria-describedby={phoneError ? 'bot-phone-error' : undefined}
                        onChange={(e) => {
                          setPhoneNumber(e.target.value.replace(/\D/g, ''));
                          setPhoneError('');
                        }}
                        className={`${mono} h-12 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]`}
                      />
                      {phoneError ? (
                        <p id="bot-phone-error" role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                          {phoneError}
                        </p>
                      ) : (
                        <p className="text-xs text-[var(--muted)]">
                          Format internasional tanpa tanda +, contohnya 62812xxxxxxx.
                        </p>
                      )}
                    </motion.div>
                  )}

                  <button
                    type="button"
                    onClick={startConnecting}
                    disabled={isGenerating}
                    className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-strong)] px-6 font-semibold text-white transition-colors hover:bg-[var(--accent-strong-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${focusRing}`}
                  >
                    {isGenerating ? 'Menyiapkan...' : 'Mulai tautkan (simulasi)'}
                  </button>
                </motion.div>
              )}

              {connectionStatus === 'connecting' && (
                <motion.div
                  key="connecting"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center"
                >
                  {pairingMethod === 'qr' ? (
                    <div className="flex flex-col items-center space-y-6">
                      <div className="flex h-48 w-48 max-w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--muted)]">
                        {qrLoaded ? (
                          <>
                            <QrCode className="h-16 w-16" aria-hidden="true" />
                            <span className="text-xs font-bold">QR simulasi</span>
                          </>
                        ) : (
                          <RefreshCw className="h-8 w-8 animate-spin" aria-hidden="true" />
                        )}
                      </div>
                      <div className="max-w-md space-y-2">
                        <p className="text-sm font-bold text-[var(--text)]">Pindai kode QR dari WhatsApp</p>
                        <p className="text-xs leading-relaxed text-[var(--muted)]">
                          Langkah umumnya: buka WhatsApp, masuk ke Menu atau Pengaturan
                          &gt; Perangkat tertaut &gt; Tautkan perangkat, lalu arahkan kamera
                          ke layar ini. Kode QR di atas adalah contoh dan belum dapat
                          digunakan untuk penautan.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex w-full flex-col items-center space-y-6">
                      <div
                        className={`${mono} flex h-16 max-w-full items-center justify-center overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 text-2xl font-bold tracking-[0.2em] text-[var(--text)] sm:px-8`}
                      >
                        {pairingCode || '--------'}
                      </div>
                      <div className="max-w-md space-y-2">
                        <p className="text-sm font-bold text-[var(--text)]">Masukkan kode pairing di WhatsApp</p>
                        <p className="text-xs leading-relaxed text-[var(--muted)]">
                          Langkah umumnya: buka Perangkat tertaut di WhatsApp, pilih
                          &quot;Tautkan dengan nomor telepon&quot;, lalu masukkan kode
                          8 karakter ini. Kode di atas adalah contoh simulasi.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                    <button
                      type="button"
                      onClick={simulateConnected}
                      disabled={isGenerating}
                      className={`min-h-11 rounded-lg bg-[var(--accent-strong)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-strong-hover)] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                    >
                      {isGenerating ? 'Memproses...' : 'Simulasikan berhasil'}
                    </button>
                    <button
                      type="button"
                      onClick={disconnectBot}
                      className={`min-h-11 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-6 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
                    >
                      Batal
                    </button>
                  </div>
                </motion.div>
              )}

              {connectionStatus === 'connected' && (
                <motion.div
                  key="connected"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 sm:flex-row sm:items-start"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <h3 className="font-bold text-emerald-700 dark:text-emerald-400">
                      Terhubung (simulasi)
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--muted)]">
                      Status ini hanya contoh tampilan, bukan sesi WhatsApp aktif. Perintah
                      bot belum dapat dijalankan dari halaman ini.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={disconnectBot}
                        className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 ${focusRing}`}
                      >
                        <Power className="h-4 w-4" /> Putuskan bot
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className={`${card} space-y-6`}>
            <h2 className={`${display} flex items-center gap-2 text-lg font-bold text-[var(--text)]`}>
              <Sliders className="h-5 w-5 text-[var(--accent-text)]" />
              Pengaturan bot
            </h2>

            <div className="space-y-2">
              <label htmlFor="bot-prefix" className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text)]">
                <Hash className="h-4 w-4 text-[var(--muted)]" /> Prefix perintah
              </label>
              <input
                id="bot-prefix"
                type="text"
                maxLength={4}
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className={`${mono} h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-bold text-[var(--text)] outline-none transition-colors focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]`}
              />
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Karakter di awal perintah bot, misalnya{' '}
                <span className={mono}>.menu</span> atau <span className={mono}>!help</span>.
              </p>
            </div>

            <div className="space-y-3">
              <Toggle
                label="Pesan sambutan"
                description="Kirim pesan sambutan untuk anggota grup baru."
                value={welcomeMessage}
                onChange={setWelcomeMessage}
              />
              <Toggle
                label="Unduh otomatis"
                description="Unduh tautan yang dikirim di chat secara otomatis."
                value={autoDownloader}
                onChange={setAutoDownloader}
              />
              <Toggle
                label="Mode sendiri"
                description="Bot hanya merespons pemilik akun."
                value={selfMode}
                onChange={setSelfMode}
              />
            </div>

            <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs leading-relaxed text-[var(--muted)]">
              <p className="font-bold text-[var(--text)]">Catatan</p>
              <p>
                Pengaturan di halaman ini masih contoh tampilan dan belum tersimpan ke
                server. Ketersediaan bot mengikuti kondisi server Asuma dan tidak
                dijamin selalu online.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
