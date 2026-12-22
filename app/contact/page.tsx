'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Mail, 
  MessageCircle, 
  Github, 
  Send,
  CheckCircle,
  AlertCircle,
  User,
  AtSign,
  FileText,
  Phone,
  Clock,
  Smartphone
} from 'lucide-react';
import { apiFetch } from '@/lib/auth';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      if (res.success) {
        setIsSuccess(true);
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        setError(res.error || 'Gagal mengirim pesan');
      }
    } catch (err) {
      setError('Gagal mengirim pesan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const contactMethods = [
    {
      icon: MessageCircle,
      label: 'WhatsApp Business',
      value: '+44 7920 601019',
      href: 'https://wa.me/message/WMS27AAA5BQHL1',
      color: 'text-green-500',
      bg: 'bg-green-500/10 border-green-500/20',
      description: 'Hubungi Asuma melalui WhatsApp Business',
    },
    {
      icon: Phone,
      label: 'Nomor WhatsApp',
      value: '+44 7920 601019',
      href: 'https://wa.me/447920601019',
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      description: 'Hubungi Asuma melalui nomor WhatsApp',
    },
    {
      icon: Mail,
      label: 'Email',
      value: 'support@asuma.my.id',
      href: 'mailto:support@asuma.my.id',
      color: 'text-[var(--accent-text)]',
      bg: 'bg-[#2563EB]/10 border-[#2563EB]',
      description: 'Untuk pertanyaan dan laporan resmi',
    },
    {
      icon: Github,
      label: 'GitHub',
      value: 'asuma-labs',
      href: 'https://github.com/asuma-labs',
      color: 'text-[var(--muted)]',
      bg: 'bg-[var(--surface-hover)] border-[var(--border)]',
      description: 'Repositori publik Asuma di GitHub',
    },
  ];

  return (
    <div className="bg-[var(--bg)] min-h-screen text-[var(--text)] transition-colors duration-300 p-6 pt-24 pb-24 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
      </div>

      <div className="w-full max-w-4xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link href="/" className="inline-flex items-center text-[var(--muted)] hover:text-[var(--text)] transition-colors mb-8 font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Beranda
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center space-y-4 mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent">
            Hubungi Asuma
          </h1>
          <p className="text-[var(--muted)] max-w-2xl mx-auto text-lg leading-relaxed">
            Pertanyaan, saran, atau laporan masalah dapat disampaikan melalui kanal berikut.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-[var(--surface)] mb-8 p-6 rounded-2xl border border-green-500/20 text-center"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-green-500/20">
                <Phone className="w-6 h-6 text-green-500" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-[var(--muted)]">WhatsApp Asuma</p>
                <a 
                  href="https://wa.me/447920601019" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-xl font-bold text-green-600 dark:text-green-400 hover:underline flex items-center gap-2"
                >
                  +44 7920 601019
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="hidden sm:block w-px h-10 bg-[var(--surface-hover)]" />
            <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>WhatsApp Business · <span className="font-medium">Mulai Chat</span></span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10"
        >
          {contactMethods.map((method, index) => {
            const IconComponent = method.icon;
            return (
              <a
                key={index}
                href={method.href}
                target={method.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className={`p-6 rounded-2xl border${method.bg}bg-[var(--surface)] hover:scale-105 transition-transform duration-200 flex items-start gap-4 group`}
              >
                <div className={`p-3 rounded-xl${method.bg}shrink-0`}>
                  <div className={method.color}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-[var(--text)]">{method.label}</h3>
                  <p className="text-sm text-[var(--muted)] mt-0.5 font-mono">{method.value}</p>
                  {method.description && (
                    <p className="text-xs text-[var(--muted)] mt-1">{method.description}</p>
                  )}
                </div>
              </a>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-4 rounded-2xl bg-[#2563EB]/5 border border-[#2563EB] mb-10 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#2563EB]/10">
              <Clock className="w-5 h-5 text-[var(--accent-text)]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--text)]">Kanal Kontak</p>
              <p className="text-xs text-[var(--muted)]">Pilih kanal yang paling sesuai dengan kebutuhan Anda.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[var(--muted)]">WhatsApp dan email</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm"
        >
          <h2 className="text-2xl font-bold mb-6 text-[var(--text)] flex items-center gap-2">
            <Mail className="w-5 h-5 text-[var(--accent-text)]" />
            Kirim Pesan
          </h2>

          {isSuccess && (
            <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>Pesan berhasil dikirim. Terima kasih, pesan Anda sudah kami terima.</span>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all"
                    placeholder="Nama Anda"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all"
                    placeholder="email@example.com"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                Nomor WhatsApp <span className="text-[var(--muted)] text-xs font-normal">(opsional)</span>
              </label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all"
                  placeholder="Contoh: +447920601019"
                />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1.5">
                Isi jika Anda ingin dihubungi kembali melalui WhatsApp.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                Subjek <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all"
                  placeholder="Subjek pesan"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                Pesan <span className="text-red-500">*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all resize-none"
                placeholder="Tulis pesan Anda di sini..."
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="bg-[var(--surface)] w-full py-3 px-6 rounded-xl text-[var(--text)] font-semibold transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-[var(--border)] border-t-transparent" />
                  Mengirim...
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Terkirim
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Kirim Pesan
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-[var(--muted)] mt-4">
            Pesan Anda akan diteruskan kepada admin Asuma.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
