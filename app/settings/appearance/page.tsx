'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Check, Moon, Sun } from 'lucide-react';
import { getToken } from '@/lib/auth';
import { PageHeader, focusRing } from '../_components';

const OPTIONS = [
  {
    value: 'dark',
    label: 'Gelap',
    desc: 'Hitam abu khas Asuma. Default-nya memang ini.',
    icon: Moon,
  },
  {
    value: 'light',
    label: 'Terang',
    desc: 'Putih bersih dengan aksen biru yang sama.',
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
        label="Preferences"
        title="Appearance"
        desc="Pilih tema yang enak di mata kamu. Pilihan tersimpan di browser ini, jadi kunjungan berikutnya tetap sama."
      />
      <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Pilihan tema">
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
              className={`min-h-11 rounded-xl border p-6 text-left transition-colors ${focusRing} ${
                isActive
                  ? 'border-[#2563EB] bg-[var(--surface-hover)]'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <Icon
                  className={`h-6 w-6 ${
                    isActive ? 'text-[var(--accent-text)]' : 'text-[var(--muted)]'
                  }`}
                  aria-hidden="true"
                />
                {isActive && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Dipakai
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
