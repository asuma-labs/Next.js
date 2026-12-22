"use client";

import { useRouter } from 'next/navigation';

export default function OfflinePage() {
  const router = useRouter();

  return (
    <div className="bg-[var(--bg)] flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[var(--text)] mb-4">Tidak Ada Koneksi</h1>
        <p className="text-[var(--muted)] mb-6">Koneksi internet terputus. Periksa koneksi Anda, lalu coba lagi.</p>
        <button
          onClick={() => router.refresh()}
          className="px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
