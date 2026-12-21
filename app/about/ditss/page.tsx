'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, User, ChevronRight } from 'lucide-react';

export default function AboutDitssPage() {
  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="bg-[var(--bg)] min-h-screen text-[var(--text)] transition-colors duration-300 p-6 pt-24 pb-24 flex justify-center relative overflow-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
      </div>

      <div className="w-full max-w-3xl relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link href="/about" className="inline-flex items-center text-[var(--muted)] hover:text-[var(--text)] transition-colors mb-8 mt-8 font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to About
          </Link>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div variants={itemVariants} className="flex items-center gap-4 mb-4">
            <div className="bg-[var(--surface)] w-16 h-16 text-[var(--accent-text)] rounded-2xl flex items-center justify-center border border-[#2563EB] shadow-xs">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent">Tentang Ditss</h1>
              <p className="text-[var(--muted)] text-lg font-medium">Developer Asuma</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="prose prose-zinc prose-invert max-w-none">
            <div className="space-y-6 text-[var(--muted)] leading-relaxed text-lg">
              <p>
                Halo! Saya <strong>Ditss (Aditia)</strong>, seorang developer yang memiliki passion dalam membangun solusi digital yang praktis, efisien, dan bermanfaat bagi banyak orang.
              </p>
              
              <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
                <p className="m-0">
                  Saya berfokus pada pengembangan WhatsApp Bot, backend API, dan aplikasi web modern menggunakan teknologi seperti Node.js, Next.js, dan berbagai teknologi JavaScript lainnya.
                </p>
              </div>

              <p>
                Saya adalah pengembang di balik <strong>Asuma</strong>, sebuah bot WhatsApp yang dirancang untuk membantu pengguna dalam mengelola grup, mencari informasi dengan cepat, mengotomatisasi berbagai aktivitas, hingga menyediakan hiburan melalui fitur-fitur interaktif.
              </p>

              <blockquote className="border-l-4 border-[#2563EB] pl-4 py-2 italic text-[var(--muted)]">
                &quot;Saya percaya bahwa teknologi seharusnya mampu mempermudah pekerjaan sehari-hari dan memberikan pengalaman yang nyaman bagi penggunanya.&quot;
              </blockquote>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="pt-8 mt-8 border-t border-[var(--border)]">
            <Link href="/about/asuma" className="inline-flex items-center justify-between w-full p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface)] transition-colors shadow-sm">
              <div>
                <p className="text-sm text-[var(--muted)] mb-1 font-medium">Selanjutnya</p>
                <p className="font-bold text-[var(--text)] text-lg">Mengenal Asuma</p>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--muted)]" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
