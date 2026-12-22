import { ImageResponse } from 'next/og';

export const alt = 'AsumaBot, bot WhatsApp buatan Ditss';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Gambar OG hitam-biru sederhana: nama besar, satu baris jujur, garis biru.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '90px',
          background: '#0B0D10',
          color: '#F7F8F8',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 110, fontWeight: 800, letterSpacing: -2 }}>
          <span>Asuma</span>
          <span style={{ color: '#2563EB' }}>Bot</span>
        </div>
        <div style={{ fontSize: 40, color: '#9AA3AF', marginTop: 24, maxWidth: 900 }}>
          Bot WhatsApp yang beneran dipakai tiap hari, dibuat sendirian oleh Ditss.
        </div>
        <div style={{ width: 220, height: 10, background: '#2563EB', borderRadius: 999, marginTop: 56 }} />
        <div style={{ fontSize: 30, color: '#8FBCF5', marginTop: 36 }}>asuma.my.id</div>
      </div>
    ),
    size,
  );
}
