import { supabase } from '@/lib/supabase';

export type Location = {
  id: string;
  name: string;
  surcharge: number;
  isComingSoon?: boolean;
};

export type Addon = {
  id: string;
  slug: string;
  name: string;
  price: number;
};

// Deterministic UUIDs — must match migrate-locations.sql exactly.
// Both photo and Membercheck reference the same Supabase rows by these IDs.
const LOCATION_UUIDS = {
  shibuya:   '11111111-1111-1111-1111-111111111111',
  shinjuku:  '22222222-2222-2222-2222-222222222222',
} as const;

export async function fetchLocations(): Promise<Location[]> {
  const { data, error } = await supabase
    .from('locations')
    .select('id, name, surcharge, sort_order')
    .order('sort_order', { ascending: true });
  if (error) throw error;

  // Canonical list of Tokyo shooting locations shown to customers.
  // "Seoul" is listed as coming-soon (frontend-only, not in DB).
  const CANONICAL_LOCATIONS: Location[] = [
    { id: LOCATION_UUIDS.shibuya,   name: 'Shibuya',   surcharge: 0 },
    { id: LOCATION_UUIDS.shinjuku,  name: 'Shinjuku',  surcharge: 0 },
    { id: 'coming-soon-seoul',      name: 'Seoul',      surcharge: 0, isComingSoon: true },
  ];

  // If a DB row exists for a location (matched by our known UUID), trust its
  // surcharge value from the DB so staff can update pricing without a code deploy.
  const dbById = new Map((data ?? []).map((l) => [l.id as string, l]));

  return CANONICAL_LOCATIONS.map((loc) => {
    const dbRow = dbById.get(loc.id);
    return {
      id: loc.id,
      name: loc.name,
      surcharge: dbRow ? (dbRow.surcharge as number) : loc.surcharge,
      isComingSoon: loc.isComingSoon,
    };
  });
}

export async function fetchAddons(): Promise<Addon[]> {
  const { data, error } = await supabase
    .from('addons')
    .select('id, slug, name, price');
  if (error) throw error;
  return (data ?? []).map((a) => ({
    id: a.id as string,
    slug: a.slug as string,
    name: a.name as string,
    price: a.price as number,
  }));
}
