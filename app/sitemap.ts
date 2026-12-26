import type { MetadataRoute } from 'next';
import { guidePath, guides } from '@/lib/guides';
import { SITE_URL } from '@/lib/seo';
import { PLANS } from '@/lib/plans';
import { LOCATION_SLUGS } from '@/lib/locations-content';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/book`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/locations`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/commercial-law`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const planEntries: MetadataRoute.Sitemap = PLANS.map((plan) => ({
    url: `${SITE_URL}/plan/${plan.slug}`,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const locationEntries: MetadataRoute.Sitemap = LOCATION_SLUGS.map((slug) => ({
    url: `${SITE_URL}/locations/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const guideEntries = ['/guides', ...guides.map(guide => guidePath(guide.id))]
    .map(path => ({ url: SITE_URL + path }));
  return [...staticEntries, ...planEntries, ...locationEntries, ...guideEntries];
}
