'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  Link2,
  Video,
  Music,
  Youtube,
  Instagram,
  Facebook,
  Loader2,
  CheckCircle,
  Play,
  Globe,
  Clock,
} from 'lucide-react';

const display = 'font-[family-name:var(--font-archivo)]';
const mono = 'font-[family-name:var(--font-jetbrains)]';
const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]';
const card = 'rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6';

interface DownloadHistoryItem {
  id: string;
  url: string;
  host: string;
  title: string;
  format: 'mp4' | 'mp3';
  size: string;
  date: string;
}

export default function DownloaderPage() {
  const [inputUrl, setInputUrl] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'mp4' | 'mp3'>('mp4');
  const [downloadStep, setDownloadStep] = useState<'idle' | 'analyzing' | 'downloading' | 'converting' | 'success'>('idle');
  const [progressVal, setProgressVal] = useState(0);
  const [detectedEngine, setDetectedEngine] = useState<'general' | 'youtube' | 'tiktok' | 'instagram' | 'facebook'>('general');
  const [activeMediaTitle, setActiveMediaTitle] = useState('');
  const [activeMediaSize, setActiveMediaSize] = useState('');

  const [history, setHistory] = useState<DownloadHistoryItem[]>([
    { id: '1', url: 'https://youtube.com/watch?v=dQw4w9WgXcQ', host: 'youtube', title: 'Rick Astley - Never Gonna Give You Up (Official Music Video)', format: 'mp4', size: '14.2 MB', date: 'Baru saja' },
    { id: '2', url: 'https://tiktok.com/@tiktok/video/1234567890', host: 'tiktok', title: 'Video TikTok contoh dari riwayat', format: 'mp4', size: '4.8 MB', date: '2 jam lalu' },
    { id: '3', url: 'https://instagram.com/p/C_abcd123456', host: 'instagram', title: 'Asuma Labs - Reel contoh', format: 'mp3', size: '3.1 MB', date: 'Kemarin' },
  ]);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputUrl(value);

    if (value.includes('youtube.com') || value.includes('youtu.be')) {
      setDetectedEngine('youtube');
    } else if (value.includes('tiktok.com')) {
      setDetectedEngine('tiktok');
    } else if (value.includes('instagram.com')) {
      setDetectedEngine('instagram');
    } else if (value.includes('facebook.com') || value.includes('fb.watch')) {
      setDetectedEngine('facebook');
    } else {
      setDetectedEngine('general');
    }
  };

  const startDownloadSim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl) return;

    setDownloadStep('analyzing');
    setProgressVal(0);

    let title = 'Media dari link kamu';
    let size = '12.5 MB';
    if (detectedEngine === 'youtube') {
      title = 'Asuma - Tutorial Next.js.mp4';
      size = '22.4 MB';
    } else if (detectedEngine === 'tiktok') {
      title = 'Video_TikTok_' + Math.floor(Math.random() * 1000) + '.mp4';
      size = '6.1 MB';
    } else if (detectedEngine === 'instagram') {
      title = 'Media_Instagram.mp4';
      size = '8.9 MB';
    } else if (detectedEngine === 'facebook') {
      title = 'Video_Facebook.mp4';
      size = '18.0 MB';
    }
    setActiveMediaTitle(title);
    setActiveMediaSize(size);

    setTimeout(() => {
      setDownloadStep('downloading');

      const interval = setInterval(() => {
        setProgressVal((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setDownloadStep('converting');

            setTimeout(() => {
              setDownloadStep('success');
              setHistory((prevHistory) => [
                {
                  id: String(Date.now()),
                  url: inputUrl,
                  host: detectedEngine,
                  title: title,
                  format: selectedFormat,
                  size: size,
                  date: 'Baru saja',
                },
                ...prevHistory,
              ]);
            }, 1500);

            return 100;
          }
          return prev + 10;
        });
      }, 200);
    }, 1500);
  };

  const getPlatformIcon = (host: string) => {
    switch (host) {
      case 'youtube': return <Youtube className="h-5 w-5 text-red-500" />;
      case 'tiktok': return <Play className="h-5 w-5 text-[var(--text)]" />;
      case 'instagram': return <Instagram className="h-5 w-5 text-pink-500" />;
      case 'facebook': return <Facebook className="h-5 w-5 text-[var(--accent-text)]" />;
      default: return <Globe className="h-5 w-5 text-[var(--muted)]" />;
    }
  };

  const resetForm = () => {
    setInputUrl('');
    setDownloadStep('idle');
    setProgressVal(0);
    setDetectedEngine('general');
  };

  const formatButton = (format: 'mp4' | 'mp3') =>
    `flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors ${focusRing} ${
      selectedFormat === format
        ? 'border-transparent bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-hover)]'
    }`;

  return (
    <div className="w-full space-y-6 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-[var(--border)] pb-6"
      >
        <h1 className={`${display} flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[var(--text)] md:text-3xl`}>
          <Download className="h-6 w-6 shrink-0 text-[var(--accent-text)]" />
          Pengunduh
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Tempel link dari YouTube, TikTok, Instagram, atau Facebook, lalu pilih
          formatnya. Alur di halaman ini masih simulasi, jadi file-nya belum
          benar-benar diunduh.
        </p>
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
              <Link2 className="h-5 w-5 text-[var(--accent-text)]" />
              Unduh dari link
            </h2>
            <p className="mb-6 mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
              Tempel link-nya, pilih mau video atau audio, lalu mulai.
            </p>

            <AnimatePresence mode="wait">
              {downloadStep === 'idle' ? (
                <motion.form
                  key="form"
                  onSubmit={startDownloadSim}
                  className="space-y-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="space-y-2">
                    <label htmlFor="downloader-url" className="block text-sm font-semibold text-[var(--text)]">
                      Link media
                    </label>
                    <div className="relative">
                      <input
                        id="downloader-url"
                        type="url"
                        required
                        placeholder="Tempel link, misalnya https://www.youtube.com/watch?v=..."
                        value={inputUrl}
                        onChange={handleUrlChange}
                        className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-12 pr-4 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
                        {getPlatformIcon(detectedEngine)}
                      </div>
                    </div>
                  </div>

                  {detectedEngine !== 'general' && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                      Platform terdeteksi:{' '}
                      <span className="font-bold capitalize text-[var(--text)]">{detectedEngine}</span>
                    </motion.p>
                  )}

                  <div className="space-y-3">
                    <span className="block text-sm font-semibold text-[var(--text)]">Format</span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        aria-pressed={selectedFormat === 'mp4'}
                        onClick={() => setSelectedFormat('mp4')}
                        className={formatButton('mp4')}
                      >
                        <Video className="h-5 w-5 shrink-0" />
                        <span>
                          <span className="block text-sm font-bold">Video MP4</span>
                          <span className={`block text-xs ${selectedFormat === 'mp4' ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                            Kualitasnya ngikutin sumbernya.
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-pressed={selectedFormat === 'mp3'}
                        onClick={() => setSelectedFormat('mp3')}
                        className={formatButton('mp3')}
                      >
                        <Music className="h-5 w-5 shrink-0" />
                        <span>
                          <span className="block text-sm font-bold">Audio MP3</span>
                          <span className={`block text-xs ${selectedFormat === 'mp3' ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                            Audionya saja, tanpa video.
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] font-semibold text-white transition-colors hover:bg-[#1D4ED8] ${focusRing}`}
                  >
                    Mulai unduh (simulasi)
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="simulating"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center gap-6 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center"
                >
                  {downloadStep === 'analyzing' && (
                    <div className="flex flex-col items-center space-y-4 py-6">
                      <Loader2 className="h-10 w-10 animate-spin text-[var(--accent-text)]" />
                      <div className="space-y-1">
                        <p className="font-bold text-[var(--text)]">Menganalisis link...</p>
                        <p className="text-xs leading-relaxed text-[var(--muted)]">
                          Ini simulasi, jadi nggak ada permintaan beneran ke platformnya.
                        </p>
                      </div>
                    </div>
                  )}

                  {downloadStep === 'downloading' && (
                    <div className="w-full max-w-md space-y-6 py-4">
                      <div className="space-y-1.5 text-center">
                        <p className="text-sm font-bold text-[var(--text)]">Mengunduh (simulasi)...</p>
                        <p className={`${mono} text-xs text-[var(--muted)]`}>
                          {progressVal}% • {activeMediaSize}
                        </p>
                      </div>
                      <div
                        className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-hover)]"
                        role="progressbar"
                        aria-valuenow={progressVal}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Kemajuan unduhan (simulasi)"
                      >
                        <motion.div
                          className="h-full rounded-full bg-[#2563EB]"
                          initial={{ width: '0%' }}
                          animate={{ width: `${progressVal}%` }}
                          transition={{ duration: 0.1 }}
                        />
                      </div>
                    </div>
                  )}

                  {downloadStep === 'converting' && (
                    <div className="flex flex-col items-center space-y-4 py-6">
                      <Loader2 className="h-10 w-10 animate-spin text-[var(--accent-text)]" />
                      <div className="space-y-1">
                        <p className="font-bold text-[var(--text)]">
                          Mengubah ke format <span className={mono}>.{selectedFormat}</span>...
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--muted)]">
                          Sebentar, lagi disiapkan (simulasi).
                        </p>
                      </div>
                    </div>
                  )}

                  {downloadStep === 'success' && (
                    <motion.div
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      className="flex w-full flex-col items-center space-y-6 py-2"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="h-8 w-8" />
                      </div>
                      <div className="max-w-md space-y-2">
                        <p className={`${display} text-lg font-bold text-[var(--text)]`}>Selesai (simulasi)</p>
                        <p className="max-w-sm truncate text-xs font-semibold text-[var(--muted)]">{activeMediaTitle}</p>
                        <p className={`${mono} text-xs text-emerald-700 dark:text-emerald-400`}>
                          {selectedFormat === 'mp4' ? 'Video' : 'Audio'} • {activeMediaSize}
                        </p>
                      </div>

                      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                        <button
                          type="button"
                          onClick={() => {
                            alert('Ini masih simulasi, jadi belum ada file yang benar-benar tersimpan.');
                          }}
                          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] ${focusRing}`}
                        >
                          Simpan file <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={resetForm}
                          className={`min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
                        >
                          Unduh yang lain
                        </button>
                      </div>
                    </motion.div>
                  )}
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
          <div className={`${card} flex h-full flex-col space-y-6`}>
            <h2 className={`${display} flex items-center gap-2 text-lg font-bold text-[var(--text)]`}>
              <Clock className="h-5 w-5 text-[var(--accent-text)]" />
              Riwayat unduhan
            </h2>

            {history.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-6 text-center">
                <p className="text-sm font-semibold text-[var(--text)]">Belum ada riwayat</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  Hasil unduhan kamu bakal muncul di sini.
                </p>
              </div>
            ) : (
              <div className="max-h-[350px] space-y-3 overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {getPlatformIcon(item.host)}
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                          {item.host}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-[var(--muted)]">{item.date}</span>
                    </div>

                    <p className="line-clamp-1 text-xs font-bold text-[var(--text)]">{item.title}</p>

                    <div className={`${mono} mt-1 flex items-center justify-between gap-2 text-[11px] text-[var(--muted)]`}>
                      <span>
                        {item.size} • <span className="font-bold uppercase">{item.format}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => alert(`Mengunduh ulang (simulasi): ${item.title}`)}
                        className={`inline-flex min-h-8 items-center gap-1 rounded-md px-1 font-bold text-[var(--accent-text)] hover:underline ${focusRing}`}
                      >
                        Unduh ulang <Download className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-auto space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs leading-relaxed text-[var(--muted)]">
              <p className="font-bold text-[var(--text)]">Catatan</p>
              <p>
                Riwayat dan proses di halaman ini masih data contoh. Belum ada file
                yang disimpan atau diunduh beneran dari sini.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
