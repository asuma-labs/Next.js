'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Camera, Check, ImagePlus, Loader2, X } from 'lucide-react';
import { apiFetch, getToken } from '@/lib/auth';
import { useMe, type MeData } from '@/lib/use-me';
import {
  ErrorState,
  InfoRow,
  PageHeader,
  Skeleton,
  focusRing,
  heading,
  mono,
} from '../_components';

const BIO_MAX = 200;
const DISPLAY_NAME_MAX = 40;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
const COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;
const GENDER_OPTIONS = ['Laki-laki', 'Perempuan', 'Rahasia'];

const inputClass =
  'min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors hover:border-[var(--border-hover)] focus:border-[#2563EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60';
const labelClass = 'block text-sm font-medium text-[var(--text)]';
const hintClass = 'mt-1.5 text-xs leading-relaxed text-[var(--muted)]';

type ProfileFields = {
  displayName: string;
  bio: string;
  birthDate: string;
  agePublic: boolean;
  gender: string;
  genderPublic: boolean;
};

function fieldsFromProfile(profile: NonNullable<MeData['profile']>): ProfileFields {
  return {
    displayName: profile.displayName ?? '',
    bio: profile.bio ?? '',
    birthDate: profile.birthDate ?? '',
    agePublic: Boolean(profile.agePublic),
    gender: profile.gender ?? '',
    genderPublic: Boolean(profile.genderPublic),
  };
}

function ageFromBirthDate(birthDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!match) return null;
  const born = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(born.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - born.getFullYear();
  const monthDiff = now.getMonth() - born.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < born.getDate())) age -= 1;
  return age;
}

function errorMessage(res: any, fallback: string): string {
  const message = res?.error || res?.message;
  return typeof message === 'string' && message.trim() ? message : fallback;
}

export default function SettingsProfilePage() {
  const { data, loading, failed, retry } = useMe();

  if (loading) return <Skeleton />;
  if (failed || !data) return <ErrorState onRetry={retry} />;

  return <ProfileSettings data={data} />;
}

function ProfileSettings({ data }: { data: MeData }) {
  const profile = data.profile ?? {};
  const [username, setUsername] = useState(profile.name ?? '');
  const [usernameChangedAt, setUsernameChangedAt] = useState<
    number | string | null
  >(profile.usernameChangedAt ?? null);
  const [fields, setFields] = useState<ProfileFields>(() =>
    fieldsFromProfile(profile)
  );
  const [savedFields, setSavedFields] = useState<ProfileFields>(() =>
    fieldsFromProfile(profile)
  );
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    profile.profilePic || profile.avatar || null
  );
  const [bannerUrl, setBannerUrl] = useState<string | null>(profile.banner || null);
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<
    { kind: 'success' | 'error'; message: string } | null
  >(null);

  const displayName = fields.displayName.trim() || username || 'kamu';
  const dirty = JSON.stringify(fields) !== JSON.stringify(savedFields);
  const computedAge = fields.birthDate ? ageFromBirthDate(fields.birthDate) : null;

  const set = <K extends keyof ProfileFields>(key: K, value: ProfileFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setSaveState(null);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;

    if (fields.displayName.trim().length > DISPLAY_NAME_MAX) {
      setSaveState({
        kind: 'error',
        message: `Nama tampilan maksimal ${DISPLAY_NAME_MAX} karakter.`,
      });
      return;
    }
    if (fields.bio.length > BIO_MAX) {
      setSaveState({
        kind: 'error',
        message: `Bio maksimal ${BIO_MAX} karakter.`,
      });
      return;
    }
    if (fields.birthDate) {
      if (computedAge === null || computedAge < 5 || computedAge > 120) {
        setSaveState({
          kind: 'error',
          message: 'Tanggal lahir tidak valid. Silakan periksa kembali.',
        });
        return;
      }
    }

    setSaving(true);
    setSaveState(null);
    try {
      const res = await apiFetch('/api/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName: fields.displayName.trim(),
          bio: fields.bio,
          birthDate: fields.birthDate || null,
          agePublic: fields.agePublic,
          gender: fields.gender,
          genderPublic: fields.genderPublic,
        }),
      });
      if (res?.success === false || res?.error) {
        throw new Error(errorMessage(res, 'Gagal menyimpan profil.'));
      }
      // Kontrak: data berisi profil terbaru (langsung atau di data.profile).
      const latest = res?.data?.profile ?? res?.data;
      const next =
        latest && typeof latest === 'object'
          ? fieldsFromProfile({ ...profile, ...latest })
          : fields;
      setFields(next);
      setSavedFields(next);
      setSaveState({ kind: 'success', message: 'Profil tersimpan.' });
    } catch (error) {
      setSaveState({
        kind: 'error',
        message:
          error instanceof Error && error.message
            ? error.message
            : 'Gagal menyimpan profil. Silakan coba lagi nanti.',
      });
    } finally {
      setSaving(false);
    }
  };

  const genderOptions = useMemo(() => {
    const current = savedFields.gender;
    return current && !GENDER_OPTIONS.includes(current)
      ? [current, ...GENDER_OPTIONS]
      : GENDER_OPTIONS;
  }, [savedFields.gender]);

  return (
    <div>
      <PageHeader
        label="Pengaturan akun"
        title="Profil"
        desc="Atur tampilan profil publik. Tanggal lahir tidak ditampilkan; umur hanya tampil jika Anda mengizinkannya."
      />

      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        {bannerUrl && (
          // URL banner dari Cloudinary, bukan aset Next.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bannerUrl}
            alt={`Banner ${displayName}`}
            className="h-32 w-full object-cover sm:h-40"
          />
        )}
        <div className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          {avatarUrl ? (
            // URL avatar dari Cloudinary, bukan aset Next.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={`Foto profil ${displayName}`}
              className="h-16 w-16 shrink-0 rounded-xl object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] font-[family-name:var(--font-archivo)] text-2xl font-bold text-white"
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <h2 className={`${heading} flex flex-wrap items-center gap-2 text-2xl text-[var(--text)]`}>
              <span className="break-words">{displayName}</span>
              {profile.vip && (
                <span className="rounded-md border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] font-medium uppercase tracking-widest text-[var(--accent-text)]">
                  VIP
                </span>
              )}
            </h2>
            {username && (
              <p className={`${mono} mt-1 break-all text-sm text-[var(--muted)]`}>
                @{username}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 divide-y divide-[var(--border)] border-t border-[var(--border)]">
          <InfoRow label="Pengikut">
            <span className={mono}>
              {(data.social?.followers ?? 0).toLocaleString('id-ID')}
            </span>
          </InfoRow>
          <InfoRow label="Profil dilihat">
            <span className={mono}>
              {(profile.profileViews ?? 0).toLocaleString('id-ID')}
            </span>
          </InfoRow>
        </div>

        {username && (
          <Link
            href={`/${encodeURIComponent(username)}`}
            className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
          >
            Lihat profil publik
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
        </div>
      </section>

      <PhotoSection
        avatarUrl={avatarUrl}
        bannerUrl={bannerUrl}
        displayName={displayName}
        onAvatarChange={setAvatarUrl}
        onBannerChange={setBannerUrl}
      />

      <form
        onSubmit={handleSave}
        className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <h2 className={`${heading} text-lg text-[var(--text)]`}>Edit profil</h2>

        <div className="mt-5 space-y-5">
          <div>
            <label htmlFor="display-name" className={labelClass}>
              Nama tampilan
            </label>
            <input
              id="display-name"
              type="text"
              value={fields.displayName}
              onChange={(e) => set('displayName', e.target.value)}
              maxLength={DISPLAY_NAME_MAX}
              placeholder={username || 'Nama kamu'}
              autoComplete="name"
              aria-describedby="display-name-hint"
              className={`${inputClass} mt-2`}
            />
            <p id="display-name-hint" className={hintClass}>
              Nama tampilan dapat sama dengan pengguna lain. Kosongkan untuk
              menggunakan username.
            </p>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="bio" className={labelClass}>
                Bio
              </label>
              <span
                aria-live="polite"
                className={`${mono} text-xs ${
                  fields.bio.length > BIO_MAX
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-[var(--muted)]'
                }`}
              >
                {fields.bio.length}/{BIO_MAX}
              </span>
            </div>
            <textarea
              id="bio"
              value={fields.bio}
              onChange={(e) => set('bio', e.target.value)}
              maxLength={BIO_MAX}
              rows={3}
              placeholder="Tulis bio singkat."
              className={`${inputClass} mt-2 resize-y`}
            />
          </div>

          <div>
            <label htmlFor="birth-date" className={labelClass}>
              Tanggal lahir
            </label>
            <input
              id="birth-date"
              type="date"
              value={fields.birthDate}
              onChange={(e) => set('birthDate', e.target.value)}
              aria-describedby="birth-date-hint"
              className={`${inputClass} mt-2 [color-scheme:light] dark:[color-scheme:dark]`}
            />
            <p id="birth-date-hint" className={hintClass}>
              Tanggal lahir tidak pernah ditampilkan.
              {computedAge !== null && computedAge >= 0
                ? ` Umur saat ini ${computedAge} tahun.`
                : ''}
            </p>
            <Toggle
              id="age-public"
              label="Tampilkan umur di profil publik"
              checked={fields.agePublic}
              onChange={(value) => set('agePublic', value)}
            />
          </div>

          <div>
            <label htmlFor="gender" className={labelClass}>
              Jenis kelamin
            </label>
            <select
              id="gender"
              value={fields.gender}
              onChange={(e) => set('gender', e.target.value)}
              className={`${inputClass} mt-2`}
            >
              <option value="">Belum diisi</option>
              {genderOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <Toggle
              id="gender-public"
              label="Tampilkan jenis kelamin di profil publik"
              checked={fields.genderPublic}
              onChange={(value) => set('genderPublic', value)}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
          <button
            type="submit"
            disabled={saving || !dirty}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? 'Menyimpan…' : 'Simpan profil'}
          </button>
          <p aria-live="polite" className="text-sm">
            {saveState?.kind === 'success' && (
              <span className="inline-flex items-center gap-1.5 text-green-600 dark:text-green-400">
                <Check className="h-4 w-4" aria-hidden="true" />
                {saveState.message}
              </span>
            )}
            {saveState?.kind === 'error' && (
              <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400">
                <X className="h-4 w-4" aria-hidden="true" />
                {saveState.message}
              </span>
            )}
            {!saveState && dirty && (
              <span className="text-[var(--muted)]">Ada perubahan belum disimpan.</span>
            )}
          </p>
        </div>
      </form>

      <UsernameSection
        username={username}
        usernameChangedAt={usernameChangedAt}
        onChanged={(next) => {
          setUsername(next);
          setUsernameChangedAt(Date.now());
        }}
      />
    </div>
  );
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function PhotoSection({
  avatarUrl,
  bannerUrl,
  displayName,
  onAvatarChange,
  onBannerChange,
}: {
  avatarUrl: string | null;
  bannerUrl: string | null;
  displayName: string;
  onAvatarChange: (url: string) => void;
  onBannerChange: (url: string) => void;
}) {
  return (
    <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 className={`${heading} text-lg text-[var(--text)]`}>Foto profil & banner</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
        Gunakan berkas gambar dengan ukuran maksimal 5 MB. Foto baru langsung
        tampil di profil publik, chat, dan DM.
      </p>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <ImageUploader
          kind="avatar"
          title="Foto profil"
          currentUrl={avatarUrl}
          displayName={displayName}
          onUploaded={onAvatarChange}
        />
        <ImageUploader
          kind="banner"
          title="Banner"
          currentUrl={bannerUrl}
          displayName={displayName}
          onUploaded={onBannerChange}
        />
      </div>
    </section>
  );
}

function ImageUploader({
  kind,
  title,
  currentUrl,
  displayName,
  onUploaded,
}: {
  kind: 'avatar' | 'banner';
  title: string;
  currentUrl: string | null;
  displayName: string;
  onUploaded: (url: string) => void;
}) {
  const savedUrl = currentUrl;
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = `upload-${kind}`;

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickFile = (picked: File | undefined) => {
    setResult(null);
    if (!picked) return;
    if (!picked.type.startsWith('image/')) {
      setResult({ kind: 'error', message: 'Silakan pilih berkas gambar.' });
      return;
    }
    if (picked.size > MAX_IMAGE_BYTES) {
      setResult({ kind: 'error', message: 'Ukuran gambar melebihi 5 MB.' });
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const upload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    setResult(null);
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string'
            ? resolve(reader.result)
            : reject(new Error('Gambar tidak dapat dibaca. Silakan pilih berkas lain.'));
        reader.onerror = () => reject(new Error('Gambar tidak dapat dibaca. Silakan pilih berkas lain.'));
        reader.readAsDataURL(file);
      });
      const token = getToken();
      const res = await fetch(`/api/users/me/${kind}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ image }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || payload?.success === false || payload?.error) {
        throw new Error(
          errorMessage(payload, `Gagal mengunggah ${title.toLowerCase()}. Coba lagi.`)
        );
      }
      const url =
        payload?.url || payload?.data?.url || payload?.data?.profilePic || payload?.data?.banner;
      if (typeof url === 'string' && url) onUploaded(url);
      setFile(null);
      setPreview(null);
      if (inputRef.current) inputRef.current.value = '';
      setResult({ kind: 'success', message: `${title} tersimpan.` });
    } catch (error) {
      setResult({
        kind: 'error',
        message:
          error instanceof Error && error.message
            ? error.message
            : `Gagal mengunggah ${title.toLowerCase()}. Silakan coba lagi nanti.`,
      });
    } finally {
      setUploading(false);
    }
  };

  const shownUrl = preview || savedUrl;

  return (
    <div>
      <p className={labelClass}>{title}</p>
      <div
        className={`mt-2 flex items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] ${
          kind === 'avatar' ? 'h-36' : 'h-36'
        }`}
      >
        {shownUrl ? (
          // URL dari Cloudinary/preview lokal, bukan aset Next.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shownUrl}
            alt={`${title} ${displayName}`}
            className={
              kind === 'avatar'
                ? 'h-28 w-28 rounded-xl object-cover'
                : 'h-full w-full object-cover'
            }
          />
        ) : kind === 'avatar' ? (
          <span
            aria-hidden="true"
            className="flex h-28 w-28 items-center justify-center rounded-xl bg-[#2563EB] font-[family-name:var(--font-archivo)] text-4xl font-bold text-white"
          >
            {displayName.charAt(0).toUpperCase()}
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 text-sm text-[var(--muted)]">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
            Belum ada banner
          </span>
        )}
      </div>

      <label htmlFor={inputId} className="sr-only">
        Pilih {title.toLowerCase()}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => pickFile(e.target.files?.[0])}
      />
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          {file ? 'Ganti pilihan' : 'Pilih gambar'}
        </button>
        {file && (
          <button
            type="button"
            onClick={upload}
            disabled={uploading}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
          >
            {uploading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {uploading ? 'Mengunggah…' : 'Simpan'}
          </button>
        )}
      </div>
      {file && !result && (
        <p className={`${hintClass} break-all`}>
          {file.name} · {(file.size / 1024).toFixed(0)} KB. Tekan Simpan untuk
          memasang gambar ini.
        </p>
      )}
      {result && (
        <p
          aria-live="polite"
          className={`mt-2 inline-flex items-center gap-1.5 text-sm ${
            result.kind === 'success'
              ? 'text-green-600 dark:text-green-400'
              : 'text-red-600 dark:text-red-400'
          }`}
        >
          {result.kind === 'success' ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <X className="h-4 w-4" aria-hidden="true" />
          )}
          {result.message}
        </p>
      )}
    </div>
  );
}

function Toggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="mt-3 flex min-h-11 items-center justify-between gap-4">
      <span id={`${id}-label`} className="text-sm text-[var(--text)]">
        {label}
      </span>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[#2563EB]' : 'bg-[var(--surface-hover)]'
        } border border-[var(--border)] ${focusRing}`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[26px]' : 'left-[3px]'
          }`}
        />
      </button>
    </div>
  );
}

type CheckState =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'available' }
  | { kind: 'unavailable'; reason: string };

function UsernameSection({
  username,
  usernameChangedAt,
  onChanged,
}: {
  username: string;
  usernameChangedAt: number | string | null;
  onChanged: (username: string) => void;
}) {
  const [candidate, setCandidate] = useState('');
  const [check, setCheck] = useState<CheckState>({ kind: 'idle' });
  const [changing, setChanging] = useState(false);
  const [result, setResult] = useState<
    { kind: 'success' | 'error'; message: string } | null
  >(null);
  const requestRef = useRef(0);

  const changedAtMs =
    usernameChangedAt === null || usernameChangedAt === undefined
      ? null
      : typeof usernameChangedAt === 'number'
        ? usernameChangedAt
        : Date.parse(usernameChangedAt);
  const cooldownUntil =
    changedAtMs !== null && Number.isFinite(changedAtMs)
      ? changedAtMs + COOLDOWN_MS
      : null;
  const inCooldown = cooldownUntil !== null && cooldownUntil > Date.now();
  const cooldownDate = inCooldown
    ? new Date(cooldownUntil as number).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  const normalized = candidate.trim().toLowerCase();
  const formatValid = USERNAME_RE.test(normalized);
  const sameAsCurrent = normalized !== '' && normalized === username.toLowerCase();

  useEffect(() => {
    if (!normalized || sameAsCurrent || !formatValid || inCooldown) {
      setCheck({ kind: 'idle' });
      return;
    }
    setCheck({ kind: 'checking' });
    const requestId = ++requestRef.current;
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch(
          `/api/users/check-username/${encodeURIComponent(normalized)}`
        );
        if (requestRef.current !== requestId) return;
        if (res?.success === false || res?.error) {
          setCheck({
            kind: 'unavailable',
            reason: errorMessage(res, 'Ketersediaan username belum dapat diperiksa.'),
          });
          return;
        }
        const available = Boolean(res?.data?.available);
        setCheck(
          available
            ? { kind: 'available' }
            : {
                kind: 'unavailable',
                reason:
                  typeof res?.data?.reason === 'string' && res.data.reason
                    ? res.data.reason
                    : 'Username sudah dipakai orang lain.',
              }
        );
      } catch {
        if (requestRef.current !== requestId) return;
        setCheck({
          kind: 'unavailable',
          reason: 'Gagal memeriksa username. Silakan coba lagi nanti.',
        });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [normalized, sameAsCurrent, formatValid, inCooldown]);

  const handleChange = async (event: React.FormEvent) => {
    event.preventDefault();
    if (changing || check.kind !== 'available' || inCooldown) return;
    setChanging(true);
    setResult(null);
    try {
      const res = await apiFetch('/api/users/me/username', {
        method: 'POST',
        body: JSON.stringify({ username: normalized }),
      });
      if (res?.success === false || res?.error) {
        throw new Error(errorMessage(res, 'Gagal mengganti username.'));
      }
      const next =
        typeof res?.data?.username === 'string' && res.data.username
          ? res.data.username
          : normalized;
      onChanged(next);
      setCandidate('');
      setCheck({ kind: 'idle' });
      setResult({
        kind: 'success',
        message: `Username berubah menjadi @${next}. Tautan profil lama tetap diarahkan ke profil ini untuk sementara.`,
      });
    } catch (error) {
      setResult({
        kind: 'error',
        message:
          error instanceof Error && error.message
            ? error.message
            : 'Gagal mengganti username. Silakan coba lagi nanti.',
      });
    } finally {
      setChanging(false);
    }
  };

  return (
    <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 className={`${heading} text-lg text-[var(--text)]`}>Username</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
        Username sekarang{' '}
        <span className={`${mono} text-[var(--text)]`}>@{username || '-'}</span>,
        menjadi alamat profil publik Anda. Username hanya dapat diganti sekali
        dalam 30 hari, jadi pastikan pilihan baru sudah sesuai.
      </p>

      {inCooldown && (
        <p className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] px-4 py-3 text-sm text-[var(--muted)]">
          Username baru saja diganti. Perubahan berikutnya tersedia mulai {cooldownDate}.
        </p>
      )}

      <form onSubmit={handleChange} className="mt-5">
        <label htmlFor="new-username" className={labelClass}>
          Username baru
        </label>
        <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
          <input
            id="new-username"
            type="text"
            value={candidate}
            onChange={(e) => {
              setCandidate(e.target.value.toLowerCase());
              setResult(null);
            }}
            disabled={inCooldown || changing}
            placeholder="contoh: nama_pengguna"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-describedby="username-hint username-status"
            className={`${inputClass} ${mono} sm:flex-1`}
          />
          <button
            type="submit"
            disabled={changing || inCooldown || check.kind !== 'available'}
            className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
          >
            {changing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {changing ? 'Mengganti…' : 'Ganti username'}
          </button>
        </div>
        <p id="username-hint" className={hintClass}>
          3–20 karakter, huruf kecil, angka, dan underscore saja.
        </p>
        <p id="username-status" aria-live="polite" className="mt-2 min-h-5 text-sm">
          {normalized && !formatValid && (
            <span className="text-red-600 dark:text-red-400">
              Formatnya belum valid: 3–20 karakter huruf kecil, angka, atau
              underscore.
            </span>
          )}
          {sameAsCurrent && (
            <span className="text-[var(--muted)]">Username ini sedang digunakan.</span>
          )}
          {check.kind === 'checking' && (
            <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Memeriksa ketersediaan…
            </span>
          )}
          {check.kind === 'available' && (
            <span className="inline-flex items-center gap-1.5 text-green-600 dark:text-green-400">
              <Check className="h-4 w-4" aria-hidden="true" />
              @{normalized} tersedia.
            </span>
          )}
          {check.kind === 'unavailable' && (
            <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400">
              <X className="h-4 w-4" aria-hidden="true" />
              {check.reason}
            </span>
          )}
        </p>
        {result && (
          <p aria-live="polite" className="mt-2 text-sm">
            <span
              className={
                result.kind === 'success'
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }
            >
              {result.message}
            </span>
          </p>
        )}
      </form>
    </section>
  );
}
