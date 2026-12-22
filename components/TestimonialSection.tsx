// TestimonialSection.tsx
import { motion } from 'motion/react';
import { Star } from 'lucide-react';

function TestimonialCard({
  name, role, content, rating, delay
}: {
  name: string;
  role: string;
  content: string;
  rating: number;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="relative p-6 sm:p-7 rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-black/20 hover:shadow-2xl transition-all duration-300"
    >
      <div className="flex gap-1 mb-4">
        {[...Array(rating)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-600 dark:text-yellow-400" />
        ))}
      </div>
      <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed mb-6">"{content}"</p>
      <div className="flex items-center gap-3">
        <div className="bg-[var(--surface)] w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[var(--text)] font-bold text-xs sm:text-sm">
          {name.charAt(0)}
        </div>
        <div>
          <p className="font-semibold text-[var(--text)] text-xs sm:text-sm">{name}</p>
          <p className="sm:text-xs text-[var(--muted)]">{role}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function TestimonialSection() {
  return (
    <section className="py-20 sm:py-24 md:py-32 border-t border-[var(--border)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] mb-4">Contoh Penggunaan</p>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--text)]">
          Asuma untuk kebutuhan yang berbeda
        </h2>
        <p className="mt-4 sm:mt-5 text-base sm:text-lg text-[var(--muted)] max-w-lg mx-auto">Contoh cara fitur Asuma digunakan dalam aktivitas sehari-hari.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        <TestimonialCard
          delay={0}
          name="Admin Grup"
          role="Moderasi grup"
          content="Anti-spam dan antilink membantu admin menjaga grup tetap tertib tanpa memeriksa setiap pesan secara manual."
          rating={0}
        />
        <TestimonialCard
          delay={0.1}
          name="Pembuat Konten"
          role="Downloader media"
          content="Kirim tautan media di chat dan terima berkasnya langsung, tanpa membuka situs unduhan terpisah."
          rating={0}
        />
        <TestimonialCard
          delay={0.2}
          name="Pengguna Asuma"
          role="Chat dan dashboard"
          content="Asisten AI, chat antar pengguna, dan dashboard terhubung ke satu akun untuk aktivitas harian."
          rating={0}
        />
      </div>
    </section>
  );
}
