import LocationsHeader from './LocationsHeader';
import { Loading, Skeleton } from '@/components/ui/Skeleton';

export default function LocationsLoading() {
  return (
    <Loading label="Loading locations" className="min-h-screen pt-24 text-black md:pt-32">
      <LocationsHeader />
      <div className="mx-auto mt-14 grid max-w-[1400px] gap-6 px-4 md:mt-20 md:grid-cols-2 md:gap-8 md:px-12 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-black/10 bg-white">
            <Skeleton className="aspect-[4/5]" />
            <div className="space-y-3 p-5 md:p-6">
              <Skeleton className="h-6 w-28 rounded-md" />
              <Skeleton className="h-4 rounded-md" />
              <Skeleton className="h-4 w-3/4 rounded-md" />
              <Skeleton className="mt-5 h-6 w-2/3 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </Loading>
  );
}
