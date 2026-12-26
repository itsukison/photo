// Hardcoded source of truth for customer-facing plans.
// Prices here are displayed, but the server re-validates totals against the DB
// before creating a Stripe Checkout Session. Never trust client totals.

export type PlanSlug = 'quick' | 'portrait' | 'fisheye' | 'signature' | 'couple';

export type Plan = {
  slug: PlanSlug;
  name: string;
  price: number;
  originalPrice: number;
  // Price per additional person beyond the first. 0 means extra people are
  // included at no charge (e.g. the Couple / Proposal package).
  extraPersonPrice: number;
  duration: number;
  description: string;
  tagline: string;
  lens: string;
  photoCount: string;
};

export const PLANS: Plan[] = [
  {
    slug: 'quick',
    name: 'Tokyo Quick Shot',
    price: 70,
    originalPrice: 90,
    extraPersonPrice: 50,
    duration: 30,
    tagline: '30 minutes, portrait lens',
    description: 'A 30-minute walk for solo travelers who want natural portraits at two or three nearby spots.',
    lens: 'Portrait Lens Only',
    photoCount: '20 Edited Photos',
  },
  {
    slug: 'portrait',
    name: 'Full Portrait Session',
    price: 100,
    originalPrice: 130,
    extraPersonPrice: 55,
    duration: 50,
    tagline: '50 minutes, portrait lens',
    description: 'A 50-minute portrait walk with time for close-ups and wider street scenes at four or five nearby spots.',
    lens: 'Portrait Lens Only',
    photoCount: '35 Edited Photos',
  },
  {
    slug: 'fisheye',
    name: 'Fish Eye Session',
    price: 150,
    originalPrice: 190,
    extraPersonPrice: 60,
    duration: 50,
    tagline: '50 minutes, signature fish-eye',
    description: 'A 50-minute shoot with a fish-eye lens that curves the skyline and fits the street around you into the frame.',
    lens: 'Fish Eye Lens Only',
    photoCount: '50 Edited Photos',
  },
  {
    slug: 'signature',
    name: 'Signature Session',
    price: 190,
    originalPrice: 240,
    extraPersonPrice: 65,
    duration: 50,
    tagline: '50 minutes, both lenses',
    description: 'A 50-minute mix of classic portraits and wide fish-eye shots, from quiet side streets to busy crossings.',
    lens: 'Portrait + Fish Eye Lens',
    photoCount: '60 Edited Photos',
  },
  {
    slug: 'couple',
    name: 'Couple / Proposal Session',
    price: 300,
    originalPrice: 380,
    extraPersonPrice: 0,
    duration: 50,
    tagline: '50 minutes, couple story',
    description: 'A 50-minute Tokyo photoshoot for two, with portrait and fish-eye lenses for engagement photos or a surprise proposal.',
    lens: 'Portrait + Fish Eye Lens',
    photoCount: '70 Edited Photos',
  },
];

export function findPlanBySlug(slug: string): Plan | null {
  return PLANS.find((p) => p.slug === slug) ?? null;
}

export const MIN_PLAN_PRICE = Math.min(...PLANS.map((plan) => plan.price));
export const MAX_PLAN_PRICE = Math.max(...PLANS.map((plan) => plan.price));
export const DELIVERY = 'within two weeks of your shoot';
