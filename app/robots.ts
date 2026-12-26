import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    // One policy for search and AI crawlers. More specific allow-only groups
    // would override the private-path exclusions below.
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/profile', '/book/success', '/book/cancelled', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
