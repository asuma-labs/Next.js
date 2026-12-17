"use client";
import { useState, useEffect } from "react";

export default function AsumaTokiPage() {
  const [openFeature, setOpenFeature] = useState<number | null>(0);
  const [fontSize, setFontSize] = useState(16);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      setMousePos({ x: clientX, y: clientY });
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("touchmove", handleMove);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("touchmove", handleMove);
    };
  }, []);

  const features = [
    {
      title: "AI Assistant Toki",
      desc: "Asisten pintar berbasis AI yang siap membantu tugas harian, menjawab pertanyaan, dan menemani aktivitas kamu dengan gaya bicara khas Toki yang elegan dan futuristik.",
      icon: "🤖"
    },
    {
      title: "Media Downloader",
      desc: "Unduh video dan gambar dari berbagai platform sosial media secara instan dengan kualitas tertinggi, cepat, dan tanpa ribet.",
      icon: "⬇️"
    },
    {
      title: "Jadibot Clone Premium",
      desc: "Ubah WhatsApp pribadi kamu menjadi bot premium dengan fitur lengkap, aman, dan terintegrasi penuh dengan sistem database Asuma.",
      icon: "📱"
    }
  ];

  const toggleFeature = (index: number) => {
    setOpenFeature(openFeature === index ? null : index);
  };

  return (
    <div style={{ fontSize: `${fontSize}px` }} className="min-h-screen bg-slate-950 text-white overflow-hidden relative font-sans">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.5; }
          50% { transform: translateY(-20px) translateX(10px); opacity: 1; }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.95); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 0.4; }
          100% { transform: scale(0.95); opacity: 0.8; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .particle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: #22d3ee;
          border-radius: 50%;
          box-shadow: 0 0 10px #22d3ee;
          animation: float 6s infinite ease-in-out;
        }
        .halo {
          animation: pulse-ring 4s infinite ease-in-out, spin-slow 20s infinite linear;
        }
      `}</style>

      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      <div
        className="fixed w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-300 ease-out"
        style={{
          background: "radial-gradient(circle, #0ea5e9 0%, transparent 70%)",
          left: mousePos.x - 192,
          top: mousePos.y - 192
        }}
      />

      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3">
        <button
          onClick={() => setFontSize(prev => Math.min(prev + 2, 24))}
          className="w-10 h-10 rounded-full bg-cyan-500/20 backdrop-blur-md border border-cyan-400/30 flex items-center justify-center text-cyan-300 hover:bg-cyan-500/40 transition-all shadow-lg shadow-cyan-500/20"
        >
          A+
        </button>
        <button
          onClick={() => setFontSize(prev => Math.max(prev - 2, 12))}
          className="w-10 h-10 rounded-full bg-cyan-500/20 backdrop-blur-md border border-cyan-400/30 flex items-center justify-center text-cyan-300 hover:bg-cyan-500/40 transition-all shadow-lg shadow-cyan-500/20"
        >
          A-
        </button>
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12 md:py-20">
        <section className="flex flex-col items-center text-center mb-20 pt-10">
          <div className="relative w-40 h-40 mb-8 flex items-center justify-center">
            <div className="absolute inset-0 border-2 border-cyan-400/50 rounded-full halo" />
            <div className="absolute inset-4 border border-sky-300/30 rounded-full halo" style={{ animationDirection: "reverse", animationDuration: "15s" }} />
            <div className="w-24 h-24 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-4xl font-bold shadow-2xl shadow-cyan-500/50">
              A
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent mb-4">
            Asuma Toki
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-xl leading-relaxed">
            Pengalaman WhatsApp premium dengan sentuhan futuristik. Didukung oleh AI Assistant Toki, downloader cepat, dan sistem jadibot terintegrasi.
          </p>
          <div className="mt-8 flex gap-4">
            <a href="#features" className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full font-semibold shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105 transition-all">
              Mulai Sekarang
            </a>
            <a href="#contact" className="px-6 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-full font-semibold hover:bg-white/10 transition-all">
              Hubungi Kami
            </a>
          </div>
        </section>

        <section id="features" className="mb-20">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-cyan-100">
            Fitur Unggulan
          </h2>
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-slate-900/60 backdrop-blur-xl border border-cyan-500/20 rounded-2xl overflow-hidden transition-all duration-300 hover:border-cyan-400/50 shadow-lg shadow-black/20"
              >
                <button
                  onClick={() => toggleFeature(index)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{feature.icon}</span>
                    <span className="text-lg font-semibold text-white">{feature.title}</span>
                  </div>
                  <svg
                    className={`w-5 h-5 text-cyan-400 transition-transform duration-300 ${openFeature === index ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div
                  className={`transition-all duration-300 ease-in-out ${openFeature === index ? "max-h-40 opacity-100" : "max-h-0 opacity-0"} overflow-hidden`}
                >
                  <p className="px-5 pb-5 text-slate-300 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="bg-slate-900/40 backdrop-blur-xl border border-cyan-500/20 rounded-3xl p-8 md:p-10 text-center shadow-2xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white">
            Terhubung dengan Ditss Store
          </h2>
          <p className="text-slate-300 mb-8 max-w-lg mx-auto">
            Dapatkan akses premium, tanya jawab seputar layanan Asuma, atau kerjasama bisnis melalui kanal resmi kami.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a href="https://wa.me/6281234567890" className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-cyan-500/10 hover:border-cyan-400/50 transition-all">
              <span className="text-2xl">💬</span>
              <span className="font-semibold text-white">WhatsApp</span>
              <span className="text-sm text-slate-400">Chat Admin</span>
            </a>
            <a href="https://instagram.com/ditssstore" className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-cyan-500/10 hover:border-cyan-400/50 transition-all">
              <span className="text-2xl">📸</span>
              <span className="font-semibold text-white">Instagram</span>
              <span className="text-sm text-slate-400">@ditssstore</span>
            </a>
            <a href="https://asuma.my.id" className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-cyan-500/10 hover:border-cyan-400/50 transition-all">
              <span className="text-2xl">🌐</span>
              <span className="font-semibold text-white">Website</span>
              <span className="text-sm text-slate-400">asuma.my.id</span>
            </a>
          </div>
          <p className="mt-10 text-xs text-slate-500">
            © 2026 Asuma Labs & Ditss Store. All rights reserved.
          </p>
        </section>
      </main>
    </div>
  );
}
