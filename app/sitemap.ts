import type { MetadataRoute } from 'next';

// Hanya halaman publik yang beneran ada. Dashboard, settings, dan API
// tidak masuk sini.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://www.asuma.my.id';
  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
  }> = [
    { path: '', changeFrequency: 'weekly', priority: 1 },
    { path: '/register', changeFrequency: 'monthly', priority: 0.9 },
    { path: '/login', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/trading', changeFrequency: 'daily', priority: 0.8 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/status', changeFrequency: 'daily', priority: 0.6 },
    { path: '/developer', changeFrequency: 'monthly', priority: 0.5 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
    { path: '/syarat', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/privasi', changeFrequency: 'yearly', priority: 0.3 },
  ];
  return routes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: new Date(),
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
