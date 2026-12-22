import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = pageMetadata({
  title: 'Kebijakan Privasi',
  description:
    'Pelajari data yang disimpan AsumaBot, tujuan penggunaannya, dan hak kamu atas data tersebut. Tanggal lahir bersifat privat, foto disimpan di Cloudinary, dan data tidak dijual.',
  path: '/privasi',
});

export default function PrivasiPage() {
  return (
    <LegalPage
      title="Kebijakan"
      accent="Privasi"
      intro="Penjelasan mengenai data yang disimpan Asuma, tujuan penyimpanannya, dan hak kamu atas data tersebut. Data digunakan untuk menjalankan layanan dan tidak dijual kepada pihak mana pun."
      crossHref="/syarat"
      crossLabel="Syarat & Ketentuan"
      sections={[
        {
          heading: 'Data yang disimpan',
          body: (
            <>
              <p>
                Data akun meliputi nomor WhatsApp, username, nama tampilan, bio, serta foto
                profil dan banner apabila kamu mengunggahnya. Tanggal lahir dan gender
                bersifat opsional dan hanya tersimpan apabila kamu mengisinya pada
                pengaturan profil.
              </p>
              <p>
                Data aktivitas meliputi pesan yang kamu kirim di Room Chat dan DM, saldo
                beserta riwayat game dan simulator trading, serta data sesi login seperti
                alamat IP, perangkat, dan kota perkiraan untuk keamanan akun.
              </p>
            </>
          ),
        },
        {
          heading: 'Tujuan penggunaan data',
          body: (
            <p>
              Data digunakan untuk menjalankan layanan: bot mengenali akunmu, dashboard
              menampilkan profil dan saldo, chat menyampaikan pesan, dan sesi login dicatat
              agar kamu dapat melihat perangkat yang masuk serta mengakhiri sesi yang tidak
              kamu kenali. Data tidak digunakan untuk iklan dan tidak dijual kepada pihak
              ketiga.
            </p>
          ),
        },
        {
          heading: 'Data yang terlihat oleh pengguna lain',
          body: (
            <p>
              Profil publikmu menampilkan username, nama tampilan, bio, foto, dan banner.
              Nomor WhatsApp dan tanggal lahir tidak ditampilkan kepada publik. Umur dan
              gender hanya ditampilkan apabila kamu mengaktifkan pengaturannya. Secara
              bawaan, keduanya tidak ditampilkan.
            </p>
          ),
        },
        {
          heading: 'Foto profil dan banner',
          body: (
            <p>
              Foto yang kamu unggah disimpan di Cloudinary, layanan penyimpanan gambar
              yang kami gunakan, dan ditampilkan melalui alamat gambar publik agar dapat
              dimuat pada profilmu. Jangan mengunggah foto yang tidak ingin kamu tampilkan
              kepada orang lain.
            </p>
          ),
        },
        {
          heading: 'Keamanan akun',
          body: (
            <p>
              Password disimpan dalam bentuk hash, bukan teks asli, sehingga tidak dapat
              dibaca kembali. Kode OTP berlaku dalam waktu singkat dan jumlah percobaannya
              dibatasi. Login dari perangkat atau kota baru dapat memicu peringatan melalui
              WhatsApp ke nomormu. Keamanan akun juga bergantung pada kamu: jangan
              membagikan password dan kode OTP kepada siapa pun.
            </p>
          ),
        },
        {
          heading: 'Cookie dan token sesi',
          body: (
            <p>
              Setelah masuk, browser kamu menyimpan token sesi agar kamu tidak perlu masuk
              berulang kali. Pilihan tema terang atau gelap juga disimpan pada browser.
              Asuma tidak menggunakan cookie iklan atau pelacak pihak ketiga.
            </p>
          ),
        },
        {
          heading: 'Mengubah dan menghapus data',
          body: (
            <p>
              Kamu dapat mengubah profil, foto, dan pengaturan privasi kapan saja melalui
              pengaturan. Untuk menghapus akun dan data, hubungi admin melalui WhatsApp
              bisnis dari halaman Upgrade dan sebutkan username kamu. Permintaan dari nomor
              yang terdaftar akan diproses, dan data akun akan dihapus dari database.
            </p>
          ),
        },
        {
          heading: 'Perubahan kebijakan',
          body: (
            <p>
              Kebijakan ini dapat berubah apabila cara Asuma menangani data berubah. Versi
              terbaru selalu tersedia pada halaman ini beserta tanggal berlakunya.
            </p>
          ),
        },
      ]}
    />
  );
}
