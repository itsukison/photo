import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import CTASection from '@/components/CTASection';
import FAQ from '@/components/FAQ';
import JsonLd from '@/components/JsonLd';
import { guidePath } from '@/lib/guides';
import { DELIVERY, MIN_PLAN_PRICE, MAX_PLAN_PRICE, PLANS } from '@/lib/plans';
import { absoluteUrl, faqJsonLd, SITE_URL, SITE_NAME, STUDIO } from '@/lib/seo';

const title = 'Tokyo Photoshoot in Shibuya or Shinjuku';
const description = `Book a Tokyo photoshoot from $${MIN_PLAN_PRICE} in Shibuya or Shinjuku. English-speaking photographers guide solo travelers and couples through poses, from daylight to neon.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: SITE_URL, type: 'website' },
};

const HOME_FAQ = [
  {
    related: { href: guidePath('prices'), label: 'Compare prices for one or two' },
    question: 'How much does a Tokyo photoshoot with @ Studio ON cost?',
    answer:
      `Sessions range from $${MIN_PLAN_PRICE} for a 30-minute Tokyo Quick Shot to $${MAX_PLAN_PRICE} for a 50-minute Couple / Proposal Session with portrait and fish-eye lenses. Choose Shibuya or Shinjuku at no extra cost. Prices are in USD.`,
  },
  {
    related: { href: guidePath('locations'), label: 'Compare the two neighborhoods' },
    question: 'Where in Tokyo do you photograph?',
    answer:
      'Default locations are Shibuya and Shinjuku, both bookable directly at no extra cost. Each location has a dedicated guide page covering the best spots, the recommended time of day, and what to wear.',
  },
  {
    question: 'Do I need to speak Japanese to book?',
    answer:
      'No. The studio operates in English, and direction during the shoot is given in English. The team also speaks Japanese and Korean for clients who prefer those languages.',
  },
  {
    related: { href: guidePath('solo'), label: 'See a solo shoot' },
    question: 'Can I book a solo photoshoot if I feel camera-shy?',
    answer:
      'Yes. Your photographer gives you directions in English, including where to look and how to stand. For a short solo session, choose Tokyo Quick Shot in Shibuya. For more time to settle in and try different backdrops, choose Full Portrait.',
  },
  {
    related: { href: '/guides', label: 'Browse Tokyo photoshoot guides' },
    question: 'How far in advance should I book?',
    answer:
      'Two to four weeks ahead is recommended for weekend slots and peak travel seasons (cherry blossom in late March, autumn foliage in November, and December holidays). Online booking requires at least 48 hours’ notice. Check the calendar for available times.',
  },
  {
    question: 'When will I receive my edited photos?',
    answer:
      `You’ll receive your edited photos in a private gallery ${DELIVERY}. All original JPEGs and commercial rights to the final images are included.`,
  },
  {
    question: 'What is the cancellation policy?',
    answer:
      '100% refund if you cancel more than 48 hours before the shoot, 50% refund between 24 and 48 hours, and no refund within 24 hours.',
  },
  {
    related: { href: guidePath('proposal'), label: 'Plan a surprise proposal' },
    question: 'Do you handle proposal photoshoots in Tokyo?',
    answer:
      'Yes. Proposals are booked under the Couple / Proposal Session and arranged in advance with a discreet meeting plan so the partner being proposed to does not see the photographer until the moment.',
  },
  {
    related: { href: guidePath('outfits'), label: 'See outfit examples' },
    question: 'What should I wear for a Tokyo photoshoot?',
    answer:
      'Solid, mid-saturation colors read best across Shibuya and Shinjuku neon. Avoid all-white tops under saturated signage.',
  },
];

const itemListJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Tokyo Photoshoot Plans',
  itemListElement: PLANS.map((plan, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: absoluteUrl(`/plan/${plan.slug}`),
    name: plan.name,
  })),
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  description: STUDIO.description,
  publisher: { '@id': `${SITE_URL}/#studio` },
  inLanguage: 'en',
};

export default function Home() {
  return (
    <>
      <HomeClient />
      <FAQ items={HOME_FAQ} title="Tokyo Photoshoot FAQ" eyebrow="Common Questions" />
      <CTASection />
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={itemListJsonLd} />
      <JsonLd data={faqJsonLd(HOME_FAQ)} />
    </>
  );
}
