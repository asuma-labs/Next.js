'use client';

import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/auth';
import { Button, Field, Input, Textarea } from '@/components/ui';
import {
  DisplayTitle,
  MetaLine,
  PublicShell,
  focusRing,
} from '@/components/PublicEditorial';

const channels = [
  {
    label: 'Email',
    value: 'support@asuma.my.id',
    href: 'mailto:support@asuma.my.id',
    detail: 'Untuk pertanyaan dan laporan resmi.',
    external: false,
  },
  {
    label: 'GitHub',
    value: 'github.com/asuma-labs',
    href: 'https://github.com/asuma-labs',
    detail: 'Repositori publik Asuma di GitHub.',
    external: true,
  },
];

const emptyForm = { name: '', email: '', phone: '', subject: '', message: '' };

export default function ContactPage() {
  const [formData, setFormData] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setIsSuccess(false);
    try {
      const res = await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (res.success) {
        setIsSuccess(true);
        setFormData(emptyForm);
      } else {
        setError(res.error || 'Pesan gagal dikirim. Silakan coba lagi.');
      }
    } catch {
      setError('Pesan gagal dikirim. Periksa koneksi Anda, lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (isSuccess) setIsSuccess(false);
  };

  return (
    <PublicShell>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <MetaLine>kontak / asuma</MetaLine>
          <DisplayTitle>
            Hubungi <span className="text-[var(--accent-text)]">Asuma</span>
          </DisplayTitle>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
            Pertanyaan, saran, atau laporan masalah dapat disampaikan melalui kanal berikut, atau
            lewat formulir di halaman ini.
          </p>

          <div className="mt-12">
            <p className="type-meta text-[var(--muted)]">whatsapp business</p>
            <a
              href="https://wa.me/447920601019"
              target="_blank"
              rel="noreferrer"
              className={`type-display mt-2 inline-flex min-h-11 items-center gap-2 text-3xl text-[var(--text)] underline decoration-[var(--accent)] decoration-2 underline-offset-8 transition-colors hover:text-[var(--accent-text)] md:text-4xl ${focusRing}`}
            >
              +44 7920 601019
              <ArrowUpRight className="h-6 w-6 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            </a>
            <p className="mt-3 leading-relaxed text-[var(--muted)]">
              Kanal utama Asuma di WhatsApp, termasuk untuk aktivasi layanan berbayar.
            </p>
          </div>

          <div className="mt-10">
            {channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target={channel.external ? '_blank' : undefined}
                rel={channel.external ? 'noreferrer' : undefined}
                className={`group grid min-h-11 gap-1 border-t border-[var(--border)] py-5 transition-colors hover:bg-[var(--surface)] sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-3 ${focusRing}`}
              >
                <span className="font-semibold text-[var(--text)] sm:col-span-3">{channel.label}</span>
                <span className="type-meta break-all text-[var(--accent-text)] sm:col-span-5">
                  {channel.value}
                </span>
                <span className="text-sm leading-relaxed text-[var(--muted)] sm:col-span-4">
                  {channel.detail}
                </span>
              </a>
            ))}
            <div className="border-t border-[var(--border)]" />
          </div>

          <p className="mt-10 max-w-md leading-relaxed text-[var(--muted)]">
            Untuk laporan masalah, sertakan username Asuma, perintah yang dipakai, dan waktu
            kejadian. Detail tersebut membantu pemeriksaan tanpa perlu tanya jawab berulang.
          </p>
        </div>

        <section
          aria-labelledby="formulir"
          className="h-fit rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 lg:col-span-7 lg:mt-24"
        >
          <h2 id="formulir" className="type-display text-2xl text-[var(--text)] md:text-3xl">
            Kirim pesan
          </h2>
          <p className="mt-2 leading-relaxed text-[var(--muted)]">
            Pesan dari formulir ini diteruskan kepada admin Asuma.
          </p>

          {isSuccess ? (
            <p
              role="status"
              className="mt-6 flex items-start gap-2.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--success)]"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Pesan berhasil dikirim. Terima kasih, pesan Anda sudah diterima.</span>
            </p>
          ) : null}
          {error ? (
            <p
              role="alert"
              className="mt-6 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--danger)]"
            >
              {error}
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nama lengkap" htmlFor="contact-name">
                <Input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nama Anda"
                />
              </Field>
              <Field label="Email" htmlFor="contact-email">
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                />
              </Field>
            </div>
            <div>
              <Field label="Nomor WhatsApp (opsional)" htmlFor="contact-phone">
                <Input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  aria-describedby="contact-phone-hint"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Contoh: +6281234567890"
                />
              </Field>
              <p id="contact-phone-hint" className="mt-1.5 text-sm text-[var(--muted)]">
                Isi jika Anda ingin dihubungi kembali melalui WhatsApp.
              </p>
            </div>
            <Field label="Subjek" htmlFor="contact-subject">
              <Input
                id="contact-subject"
                name="subject"
                type="text"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="Subjek pesan"
              />
            </Field>
            <Field label="Pesan" htmlFor="contact-message">
              <Textarea
                id="contact-message"
                name="message"
                required
                rows={6}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tulis pesan Anda di sini"
                className="resize-y"
              />
            </Field>
            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />
                  Mengirim
                </>
              ) : (
                'Kirim pesan'
              )}
            </Button>
          </form>
        </section>
      </div>
    </PublicShell>
  );
}
