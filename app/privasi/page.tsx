import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = pageMetadata({
  title: 'Kebijakan Privasi',
  description:
    'Data apa yang disimpan AsumaBot, buat apa, dan hak kamu atas data itu. Tanggal lahir privat, foto di Cloudinary, data tidak dijual.',
  path: '/privasi',
});

export default function PrivasiPage() {
  return (
    <LegalPage
      title="Kebijakan"
      accent="Privasi"
      intro="Data apa saja yang Asuma simpan, kenapa disimpan, dan apa yang bisa kamu lakukan soal datamu. Singkatnya: data dipakai buat menjalankan layanan, tidak dijual ke siapa pun."
      crossHref="/syarat"
      crossLabel="Syarat & Ketentuan"
      sections={[
        {
          heading: 'Data yang disimpan',
          body: (
            <>
              <p>
                Data akun: nomor WhatsApp, username, nama tampilan, bio, foto profil dan
                banner kalau kamu unggah. Tanggal lahir dan gender sifatnya opsional, hanya
                kalau kamu isi sendiri di pengaturan profil.
              </p>
              <p>
                Data aktivitas: pesan yang kamu kirim di Room Chat dan DM, saldo beserta
                riwayat game dan trading simulator, serta data sesi login seperti alamat
                IP, perangkat, dan kota perkiraan untuk keamanan akun.
              </p>
            </>
          ),
        },
        {
          heading: 'Untuk apa data itu dipakai',
          body: (
            <p>
              Buat menjalankan layanan: bot mengenali akunmu, dashboard menampilkan
              profil dan saldomu, chat menyampaikan pesanmu, dan sesi login dicatat supaya
              kamu bisa melihat perangkat mana saja yang masuk dan mengeluarkan yang tidak
              kamu kenal. Data tidak dipakai buat iklan dan tidak dijual ke pihak ketiga.
            </p>
          ),
        },
        {
          heading: 'Yang dilihat pengguna lain',
          body: (
            <p>
              Profil publikmu menampilkan username, nama tampilan, bio, foto, dan banner.
              Nomor WhatsApp dan tanggal lahir tidak ditampilkan ke publik. Umur dan
              gender hanya tampil kalau kamu menyalakan sendiri pengaturannya, dan secara
              bawaan keduanya mati.
            </p>
          ),
        },
        {
          heading: 'Foto profil dan banner',
          body: (
            <p>
              Foto yang kamu unggah disimpan di Cloudinary, layanan penyimpanan gambar
              yang kami pakai, dan ditampilkan lewat alamat gambar publik supaya bisa
              dimuat di profilmu. Jangan unggah foto yang tidak ingin kamu tampilkan ke
              orang lain.
            </p>
          ),
        },
        {
          heading: 'Keamanan akun',
          body: (
            <p>
              Password disimpan dalam bentuk hash, bukan teks asli, jadi tidak bisa dibaca
              balik. Kode OTP berlaku singkat dan dibatasi percobaannya. Login dari
              perangkat atau kota baru bisa memicu peringatan lewat WhatsApp ke nomormu.
              Tetap saja, keamanan akunmu juga bergantung pada kamu: jangan bagikan
              password dan kode OTP ke siapa pun.
            </p>
          ),
        },
        {
          heading: 'Cookie dan token sesi',
          body: (
            <p>
              Setelah masuk, browsermu menyimpan token sesi supaya kamu tidak perlu login
              berulang kali. Pilihan tema terang atau gelap juga disimpan di browser.
              Asuma tidak memasang cookie iklan atau pelacak pihak ketiga.
            </p>
          ),
        },
        {
          heading: 'Mengubah dan menghapus data',
          body: (
            <p>
              Profil, foto, dan pengaturan privasi bisa kamu ubah sendiri kapan saja di
              pengaturan. Kalau ingin akun dan datamu dihapus, hubungi admin lewat
              WhatsApp bisnis dari halaman Upgrade dan sebutkan username kamu. Permintaan
              dari nomor yang terdaftar akan diproses, dan data akunmu dihapus dari
              database.
            </p>
          ),
        },
        {
          heading: 'Perubahan kebijakan',
          body: (
            <p>
              Kebijakan ini bisa berubah kalau cara Asuma menangani data berubah. Versi
              terbaru selalu ada di halaman ini, lengkap dengan tanggal berlakunya.
            </p>
          ),
        },
      ]}
    />
  );
}
