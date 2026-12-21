// app/about/page.tsx
'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Bot, Code2, ArrowLeft } from 'lucide-react';

export default function AboutPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
    },
  };

  return (
    <div className="bg-[#08090A] min-h-screen text-[#F7F8F8] transition-colors duration-300 flex flex-col items-center justify-center p-6 pt-24 pb-24 relative overflow-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
      </div>

      <div className="w-full max-w-4xl space-y-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link href="/" className="inline-flex items-center text-[#8A8F98] hover:text-[#F7F8F8] transition-colors font-medium">
            <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
            Back to Home
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center space-y-4"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent">
            About
          </h1>
          <p className="text-[#8A8F98] max-w-2xl mx-auto text-lg leading-relaxed">
            Pelajari lebih lanjut tentang Ditss, developer di balik Asuma, dan mengenal lebih dalam tentang Asuma Bot.
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 gap-6 mt-12"
        >
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
          >
            <Link href="/about/ditss">
              <div className="group border border-[#25272A] bg-[#101112] hover:bg-[#101112] hover:border-[#25272A] transition-all rounded-3xl p-8 cursor-pointer h-full flex flex-col shadow-sm">
                <div className="bg-[#101112] w-14 h-14 text-[#7FB2F0] rounded-2xl flex items-center justify-center mb-6 border border-[#2563EB]">
                  <Code2 className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-bold mb-3 text-[#F7F8F8] flex items-center">
                  Tentang Ditss
                </h2>
                <p className="text-[#8A8F98] mb-6 flex-1 leading-relaxed text-sm">
                  Pengembang di balik Asuma. Fokus pada pengembangan aplikasi web modern, backend API, dan WhatsApp bot.
                </p>
                <div className="flex items-center text-[#7FB2F0] font-semibold group-hover:translate-x-2 transition-transform">
                  Baca selengkapnya <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </div>
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
          >
            <Link href="/about/asuma">
              <div className="group border border-[#25272A] bg-[#101112] hover:bg-[#101112] hover:border-[#25272A] transition-all rounded-3xl p-8 cursor-pointer h-full flex flex-col shadow-sm">
                <div className="bg-[#101112] w-14 h-14 text-[#7FB2F0] rounded-2xl flex items-center justify-center mb-6 border border-[#25272A]">
                  <Bot className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-bold mb-3 text-[#F7F8F8] flex items-center">
                  Mengenal Asuma
                </h2>
                <p className="text-[#8A8F98] mb-6 flex-1 leading-relaxed text-sm">
                  Bot WhatsApp multifungsi yang dirancang untuk membantu pengelolaan grup, hiburan, dan otomatisasi sehari-hari.
                </p>
                <div className="flex items-center text-[#7FB2F0] font-semibold group-hover:translate-x-2 transition-transform">
                  Baca selengkapnya <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </div>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
