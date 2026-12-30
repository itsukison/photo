import Link from 'next/link';
import { Loading, Skeleton } from '@/components/ui/Skeleton';

export const bookingLayout = 'min-h-screen bg-page pt-20 lg:pt-32 pb-20 md:pb-24 text-black selection:bg-black selection:text-white';
export const bookingWidth = 'w-full max-w-3xl mx-auto px-4 md:px-6';
export const bookingHeader = 'max-lg:bg-page fixed inset-x-0 top-0 z-40 grid min-h-(--mobile-header-height) grid-cols-[1fr_auto_1fr] items-center pt-[env(safe-area-inset-top)] lg:static lg:flex lg:min-h-0 lg:gap-4 lg:pt-0';

export function CancelLink() {
  return (
    <Link href="/" className="mobile-touch-target mr-[calc(1rem+env(safe-area-inset-right))] min-w-11 justify-self-end text-sm font-medium text-black/70 transition-colors hover:text-black lg:mr-0 lg:ml-auto lg:text-gray-500">
      Cancel
    </Link>
  );
}

export default function BookingSkeleton() {
  return (
    <main className={bookingLayout}>
      <div className={bookingWidth}>
        <header className={`${bookingHeader} lg:mb-12`}>
          <Skeleton className="col-start-2 h-3.5 w-20 rounded-full" />
          <CancelLink />
        </header>
        <Loading label="Loading booking" className="space-y-4">
          <div className="flex h-8 items-center md:h-9">
            <Skeleton className="h-6 w-60 max-w-full rounded-lg md:h-7 md:w-72" />
          </div>
          <Skeleton className="mt-6 h-5 w-80 max-w-full rounded-md md:mt-8" />
          <Skeleton className="h-10 w-44 rounded-md" />
          {[0, 1, 2].map(i => (
            <div key={i} className="pt-1">
              <Skeleton className="mb-2 h-3.5 w-20 rounded-md" />
              <Skeleton className="h-[46px] rounded-lg" />
            </div>
          ))}
          <Skeleton className="mt-8 h-11 rounded-lg sm:ml-auto sm:w-39 md:mt-10" />
        </Loading>
      </div>
    </main>
  );
}

export function OptionsSkeleton({ locations = false }: { locations?: boolean }) {
  return (
    <Loading label={locations ? 'Loading locations' : 'Loading extras'}
      className={locations ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-3'}>
      {[0, 1, 2].map(i => (
        <div key={i} className={`flex items-center justify-between rounded-lg border border-black/10 bg-white px-4 ${locations ? 'h-[58px] last:h-[77px]' : 'h-[54px]'}`}>
          <Skeleton className="h-4 w-2/5 rounded-md" />
          <Skeleton className="h-3 w-14 rounded-md" />
        </div>
      ))}
    </Loading>
  );
}
