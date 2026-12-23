'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Check, Moon, Sun } from 'lucide-react';
import { getToken } from '@/lib/auth';
import { PageHeader, focusRing, panelClass } from '../_components';

const OPTIONS = [
  {
    value: 'dark',
    label: 'Gelap',
    desc: 'Tema gelap khas Asuma dan pilihan bawaan.',
    icon: Moon,
  },
  {
    value: 'light',
    label: 'Terang',
    desc: 'Tema terang dengan aksen biru Asuma.',
    icon: Sun,
  },
] as const;

export default function SettingsAppearancePage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    setMounted(true);
  }, [router]);

  return (
    <div>
      <PageHeader
        label="Preferensi"
        title="Tampilan"
        desc="Pilih tema tampilan. Pilihan tersimpan di browser ini untuk kunjungan berikutnya."
      />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4" role="radiogroup" aria-label="Pilihan tema">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const isActive = mounted && resolvedTheme === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setTheme(option.value)}
              className={`${panelClass} min-h-11 p-4 text-left transition-colors hover:bg-[var(--surface-hover)] sm:p-5 ${focusRing} ${
                isActive ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]' : ''
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </span>
                {isActive && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-soft-text)]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Aktif
                  </span>
                )}
              </span>
              <span className="mt-4 block font-[family-name:var(--font-archivo)] text-lg font-bold text-[var(--text)]">
                {option.label}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--muted)]">
                {option.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
