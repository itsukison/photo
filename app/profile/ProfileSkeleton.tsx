import { Loading, Skeleton } from '@/components/ui/Skeleton';

export function BookingsSkeleton() {
  return (
    <Loading label="Loading bookings" className="space-y-3 md:space-y-4">
      {[0, 1].map(i => (
        <div key={i} className="flex flex-col justify-between gap-3 rounded-2xl border border-black/10 bg-white p-4 md:flex-row md:items-center md:gap-4 md:p-6">
          <div>
            <div className="mb-2.5 flex h-7 items-center gap-2 md:mb-3 md:gap-3">
              <Skeleton className="h-5 w-36 rounded-md md:w-48" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="grid gap-2 sm:flex sm:gap-5">
              <Skeleton className="my-0.5 h-4 w-40 rounded-md" />
              <Skeleton className="my-0.5 h-4 w-20 rounded-md" />
            </div>
          </div>
          <div className="mt-1 flex items-center justify-between gap-6 md:mt-0">
            <div className="flex h-[46px] flex-col justify-center gap-2 md:h-13 md:items-end">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-5 w-14 rounded-md" />
            </div>
            <Skeleton className="size-8 rounded-full" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

export function PolicySkeleton() {
  return (
    <Loading label="Loading policy" className="space-y-3">
      <div className="space-y-3 rounded-xl border border-black/5 bg-white p-4">
        <Skeleton className="h-3 w-3/4 rounded-md" />
        <Skeleton className="h-3 w-1/2 rounded-md" />
      </div>
      <Skeleton className="h-[42px] rounded-xl" />
      <Skeleton className="h-[42px] rounded-xl" />
    </Loading>
  );
}

export default function ProfileSkeleton() {
  return (
    <main className="min-h-screen px-4 pt-24 text-black md:px-6 md:pt-32">
      <div className="mx-auto max-w-[848px]">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:mb-16">
          <div>
            <h1 className="mb-1.5 text-3xl font-medium tracking-tight md:mb-2 md:text-4xl">Profile</h1>
            <div className="flex h-5 items-center md:h-6"><Skeleton className="h-4 w-60 rounded-md" /></div>
          </div>
          <Skeleton className="h-11 rounded-full sm:w-26" />
        </div>
        <h2 className="mb-6 text-2xl font-medium tracking-tight md:mb-8">Your Bookings</h2>
        <BookingsSkeleton />
      </div>
    </main>
  );
}
