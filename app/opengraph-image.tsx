import { ImageResponse } from 'next/og';

export const alt = 'AsumaBot';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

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
          background: '#08090B',
          color: '#E9EDF3',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 120, fontWeight: 800, letterSpacing: -2 }}>
          <span>Asuma</span>
          <span style={{ color: '#3978EA' }}>Bot</span>
        </div>
        <div style={{ fontSize: 40, color: '#858C98', marginTop: 28, maxWidth: 900, lineHeight: 1.35 }}>
          Bot WhatsApp untuk grup dan chat harian.
        </div>
        <div style={{ width: 220, height: 10, background: '#3978EA', borderRadius: 999, marginTop: 44 }} />
        <div style={{ fontSize: 32, color: '#5B8DEF', marginTop: 30 }}>asuma.my.id</div>
      </div>
    ),
    size,
  );
}
