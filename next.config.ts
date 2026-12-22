import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/dwdpo2dft/**',
      },
    ],
  },
  async redirects() {
    return [
      {
        // Pairing publik ditutup (di-spam sampai server down).
        // Link lama diarahkan ke halaman bot yang terproteksi login.
        source: '/jadibot',
        destination: '/dashboard/bot',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://api.asuma.my.id/api/:path*',
      },
    ];
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  
  // Tambahkan ini agar Next.js 16 (Turbopack) tidak error
  // karena kamu masih punya konfigurasi webpack di bawah
  turbopack: {},

  webpack: (config, { dev }) => {
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = { ignored: /.*/ };
    }
    return config;
  },
};

export default nextConfig;
/*import type { NextConfig } from 'next';
import withSerwistInit from '@serwist/next';

const withSerwist = withSerwistInit({
  swSrc: 'app/sw.ts',               // Diperbarui ke app/sw.ts
  swDest: 'public/sw.js',           // output otomatis
  disable: process.env.NODE_ENV === 'development',
  additionalPrecacheEntries: [
    { url: '/offline', revision: 'v1' },
  ],
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://api.asuma.my.id/api/:path*',
      },
    ];
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  webpack: (config, { dev }) => {
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = { ignored: /.* };
    }
    return config;
  },
};

export default withSerwist(nextConfig);
*/
