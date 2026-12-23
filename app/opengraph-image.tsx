import { ImageResponse } from 'next/og';

export const alt = 'AsumaBot';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Gambar OG: nama besar dua warna di kartu hitam-biru.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '72px 90px',
          background: '#0B0D10',
          color: '#F7F8F8',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 120, fontWeight: 800, letterSpacing: -2 }}>
          <span>Asuma</span>
          <span style={{ color: '#2563EB' }}>Bot</span>
        </div>
        <div style={{ fontSize: 40, color: '#9AA3AF', marginTop: 28, maxWidth: 900, lineHeight: 1.35 }}>
          Bot WhatsApp untuk grup dan chat harian.
        </div>
        <div style={{ width: 220, height: 10, background: '#2563EB', borderRadius: 999, marginTop: 44 }} />
        <div style={{ fontSize: 32, color: '#8FBCF5', marginTop: 30 }}>asuma.my.id</div>
      </div>
    ),
    size,
  );
}
