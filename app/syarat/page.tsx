import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = pageMetadata({
  title: 'Syarat & Ketentuan',
  description:
    'Syarat penggunaan AsumaBot, mencakup bot WhatsApp, dashboard, chat, dan simulator trading edukasi dengan saldo virtual yang tidak dapat dicairkan.',
  path: '/syarat',
});

export default function SyaratPage() {
  return (
    <LegalPage
      title="Syarat &"
      accent="Ketentuan"
      intro="Ketentuan penggunaan Asuma, ditulis ringkas dan jelas. Dengan menggunakan Asuma, kamu menyetujui ketentuan pada halaman ini."
      crossHref="/privasi"
      crossLabel="Kebijakan Privasi"
      sections={[
        {
          heading: 'Tentang Asuma',
          body: (
            <p>
              Asuma adalah bot WhatsApp dengan dashboard web yang mencakup profil, chat
              antar pengguna, game, dan simulator trading. Fitur dapat berubah, ditambah,
              atau dihentikan apabila tidak lagi layak dipertahankan.
            </p>
          ),
        },
        {
          heading: 'Akun dan tanggung jawab pengguna',
          body: (
            <>
              <p>
                Setiap akun terhubung ke satu nomor WhatsApp. Jaga password dan kode OTP
                kamu, dan jangan membagikannya kepada siapa pun, termasuk pihak yang mengaku
                sebagai admin. Admin Asuma tidak akan pernah meminta password atau kode OTP
                kamu.
              </p>
              <p>
                Seluruh aktivitas pada akunmu dianggap sebagai tindakanmu. Jika kamu menduga
                akunmu digunakan pihak lain, segera ubah password melalui Pengaturan
                Keamanan dan akhiri sesi yang tidak kamu kenali.
              </p>
            </>
          ),
        },
        {
          heading: 'Larangan penggunaan',
          body: (
            <p>
              Pengguna dilarang melakukan spam, penipuan, ancaman, atau gangguan terhadap
              pengguna lain. Bot tidak boleh digunakan untuk mengirim pesan massal tanpa
              izin, mengakses akun pihak lain tanpa hak, mengeksploitasi bug untuk
              menggandakan saldo, atau membebani server secara sengaja hingga mengganggu
              layanan. Pelanggaran dapat berakibat pembatasan atau pemblokiran akun. Pada
              pelanggaran berat, tindakan tersebut dapat dilakukan tanpa peringatan
              terlebih dahulu.
            </p>
          ),
        },
        {
          heading: 'Simulator trading',
          body: (
            <>
              <p>
                Trading Asuma adalah simulator edukasi untuk mempelajari cara kerja order
                book, order limit dan market, serta fee. Saldo dan aset di dalamnya bersifat
                virtual. Keduanya tidak dapat ditukar, dicairkan, atau ditarik menjadi uang
                asli, dan tidak memiliki nilai di luar Asuma.
              </p>
              <p>
                Asuma bukan bursa atau layanan investasi, dan tidak mengajak pengguna
                menempatkan dana. Hasil pada simulator tidak menjanjikan hasil apa pun pada
                trading sungguhan.
              </p>
            </>
          ),
        },
        {
          heading: 'Saldo Asuma tidak dijual',
          body: (
            <p>
              Saldo Asuma diperoleh dari game, daily claim, dan hasil simulator trading.
              Saldo tidak dijual, tidak dapat dibeli dengan uang asli, dan tidak dapat
              dicairkan. Penawaran jual beli saldo atas nama Asuma bukan berasal dari kami.
            </p>
          ),
        },
        {
          heading: 'VIP dan sewa bot',
          body: (
            <p>
              Layanan berbayar hanya mencakup VIP Premium dan sewa bot. Pembayaran
              dilakukan secara manual melalui WhatsApp admin dari halaman Upgrade. Fitur
              diaktifkan setelah admin mengonfirmasi pembayaran. Simpan bukti pembayaran
              kamu. Jika terdapat kendala aktivasi, hubungi admin yang sama dan sertakan
              bukti tersebut.
            </p>
          ),
        },
        {
          heading: 'Ketersediaan layanan',
          body: (
            <p>
              Asuma berjalan pada server sewaan dan bergantung pada WhatsApp. Gangguan,
              perawatan, atau masalah pada nomor bot dapat menyebabkan layanan berhenti
              sementara tanpa pemberitahuan sebelumnya. Kami berupaya memulihkan layanan
              secepat mungkin, tetapi tidak menjamin layanan selalu tersedia.
            </p>
          ),
        },
        {
          heading: 'Perubahan ketentuan',
          body: (
            <p>
              Ketentuan ini dapat berubah mengikuti perkembangan layanan. Versi terbaru
              selalu tersedia pada halaman ini beserta tanggal berlakunya. Dengan tetap
              menggunakan Asuma setelah perubahan berlaku, kamu dianggap menyetujui versi
              terbaru.
            </p>
          ),
        },
      ]}
    />
  );
}
