"use client";

import { useRouter } from 'next/navigation';

export default function OfflinePage() {
  const router = useRouter();

  return (
    <div className="bg-[#08090A] flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[#F7F8F8] mb-4">⚠️ Offline</h1>
        <p className="text-[#8A8F98] mb-6">Koneksi internet terputus</p>
        <button
          onClick={() => router.refresh()}
          className="px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#F7F8F8] rounded-lg transition"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
