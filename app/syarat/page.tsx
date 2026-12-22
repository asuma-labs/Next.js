import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = pageMetadata({
  title: 'Syarat & Ketentuan',
  description:
    'Syarat memakai AsumaBot: bot WhatsApp, dashboard, chat, dan trading simulator edukasi dengan saldo mainan yang tidak bisa dicairkan.',
  path: '/syarat',
});

export default function SyaratPage() {
  return (
    <LegalPage
      title="Syarat &"
      accent="Ketentuan"
      intro="Aturan main memakai Asuma. Ditulis sesingkat dan sejelas mungkin, tanpa bahasa yang muter-muter. Dengan memakai Asuma, kamu setuju sama aturan di halaman ini."
      crossHref="/privasi"
      crossLabel="Kebijakan Privasi"
      sections={[
        {
          heading: 'Asuma itu apa',
          body: (
            <p>
              Asuma adalah bot WhatsApp beserta dashboard webnya: ada profil, chat antar
              pengguna, game, dan trading simulator. Layanan ini dibuat dan dijalankan
              sendirian, jadi kadang ada fitur yang berubah, ditambah, atau dihentikan
              kalau memang sudah tidak masuk akal dipertahankan.
            </p>
          ),
        },
        {
          heading: 'Akun kamu, tanggung jawab kamu',
          body: (
            <>
              <p>
                Satu akun terikat ke satu nomor WhatsApp. Jaga password dan kode OTP kamu,
                jangan dibagikan ke siapa pun, termasuk yang mengaku admin. Admin Asuma
                tidak akan pernah minta password atau kode OTP kamu.
              </p>
              <p>
                Semua aktivitas dari akunmu dianggap perbuatanmu. Kalau merasa akunmu
                dipakai orang lain, ganti password lewat Pengaturan Keamanan dan keluarkan
                sesi yang tidak kamu kenal.
              </p>
            </>
          ),
        },
        {
          heading: 'Yang tidak boleh dilakukan',
          body: (
            <p>
              Spam, menipu, mengancam, atau mengganggu pengguna lain. Memakai bot untuk
              mengirim pesan massal yang tidak diminta, mencoba membobol akun orang,
              mengeksploitasi bug untuk menggandakan saldo, atau membebani server dengan
              sengaja sampai layanan terganggu. Melanggar aturan ini bisa membuat akunmu
              dibatasi atau diblokir, tanpa perlu peringatan dulu kalau pelanggarannya
              berat.
            </p>
          ),
        },
        {
          heading: 'Trading di Asuma cuma simulator',
          body: (
            <>
              <p>
                Trading Asuma adalah simulator edukasi buat belajar cara kerja order book,
                order limit dan market, dan fee. Saldo dan aset di dalamnya saldo mainan.
                Tidak bisa ditukar, dicairkan, atau ditarik jadi uang asli, dan harganya
                tidak punya nilai di luar Asuma.
              </p>
              <p>
                Ini bukan bursa, bukan layanan investasi, dan bukan ajakan menaruh uang.
                Menang atau kalah di simulator tidak menjanjikan hasil apa pun di trading
                sungguhan.
              </p>
            </>
          ),
        },
        {
          heading: 'Saldo Asuma tidak dijual',
          body: (
            <p>
              Saldo Asuma didapat dari main game, daily claim, dan hasil trading simulator.
              Saldo tidak dijual, tidak bisa dibeli pakai uang asli, dan tidak bisa
              dicairkan. Kalau ada yang menawarkan jual beli saldo atas nama Asuma, itu
              bukan dari kami.
            </p>
          ),
        },
        {
          heading: 'VIP dan sewa bot',
          body: (
            <p>
              Yang dijual hanya VIP Premium dan sewa bot. Pembayaran masih manual lewat
              WhatsApp admin dari halaman Upgrade, dan fitur diaktifkan setelah admin
              mengonfirmasi pembayaranmu. Simpan bukti bayarnya. Kalau ada kendala soal
              aktivasi, hubungi admin yang sama dengan bukti itu.
            </p>
          ),
        },
        {
          heading: 'Layanan bisa terganggu',
          body: (
            <p>
              Asuma berjalan di server sewaan dan bergantung pada WhatsApp. Kadang ada
              gangguan, perawatan, atau nomor bot bermasalah, dan layanan bisa berhenti
              sementara tanpa pemberitahuan sebelumnya. Kami berusaha menghidupkannya lagi
              secepat yang bisa, tapi tidak menjanjikan layanan selalu online.
            </p>
          ),
        },
        {
          heading: 'Perubahan aturan',
          body: (
            <p>
              Syarat ini bisa berubah mengikuti perkembangan layanan. Versi terbaru selalu
              ada di halaman ini, lengkap dengan tanggal berlakunya. Kalau kamu tetap
              memakai Asuma setelah perubahan berlaku, artinya kamu setuju dengan versi
              barunya.
            </p>
          ),
        },
      ]}
    />
  );
}
