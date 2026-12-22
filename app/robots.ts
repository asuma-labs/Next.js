import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/dashboard/', '/settings/'],
    },
    sitemap: 'https://www.asuma.my.id/sitemap.xml',
    host: 'https://www.asuma.my.id',
  };
}
