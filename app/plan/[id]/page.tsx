import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PlanDetails from './PlanDetails';
import JsonLd from '@/components/JsonLd';
import { DELIVERY, findPlanBySlug, PLANS, type PlanSlug } from '@/lib/plans';
import {
  breadcrumbJsonLd,
  serviceJsonLd,
  SITE_URL,
} from '@/lib/seo';

type Props = {
  params: Promise<{ id: string }>;
};

const planImages: Record<PlanSlug, string> = {
  quick: '/quickshotmain.jpg',
  portrait: '/fullportraitmain.jpg',
  fisheye: '/fisheyemain.jpg',
  signature: '/signaturemain.jpg',
  couple: '/coupleproposal.jpg',
};

// Reject unknown URLs before a streaming loading boundary sends a 200.
export const dynamicParams = false;

export function generateStaticParams() {
  return PLANS.map((plan) => ({ id: plan.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const plan = findPlanBySlug(id);

  if (!plan) {
    return {
      title: 'Plan not found',
      robots: { index: false, follow: false },
    };
  }

  const title = plan.slug === 'couple'
    ? `Tokyo Proposal & Engagement Photographer | $${plan.price}`
    : `${plan.name} | ${plan.duration} min · $${plan.price}`;
  const description = `${plan.name} in Shibuya or Shinjuku for $${plan.price}. Get ${plan.duration} minutes of guided photography in Tokyo and ${plan.photoCount.toLowerCase()} ${DELIVERY}.`;
  const heroImage = planImages[plan.slug];

  return {
    title,
    description,
    alternates: { canonical: `/plan/${plan.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/plan/${plan.slug}`,
      type: 'website',
      images: [{ url: heroImage, width: 1200, height: 1500, alt: plan.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [heroImage],
    },
  };
}

export default async function PlanPage({ params }: Props) {
  const { id } = await params;
  const plan = findPlanBySlug(id);

  if (!plan) notFound();

  const heroImage = planImages[plan.slug];

  return (
    <>
      <PlanDetails plan={plan} imageSrc={heroImage} />
      <JsonLd
        data={serviceJsonLd({
          name: plan.name,
          description: plan.description,
          url: `/plan/${plan.slug}`,
          price: plan.price,
          image: heroImage,
          areaServed: ['Shibuya', 'Shinjuku'],
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Plans', path: '/#plans' },
          { name: plan.name, path: `/plan/${plan.slug}` },
        ])}
      />
    </>
  );
}
