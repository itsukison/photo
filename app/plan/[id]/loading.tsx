import { Loading, Skeleton } from '@/components/ui/Skeleton';

export default function PlanLoading() {
  return (
    <Loading label="Loading plan" className="min-h-screen pt-[84px] md:pt-24">
      <div className="mx-auto flex min-h-[calc(100svh-84px)] max-w-[2000px] flex-col gap-8 px-4 pt-4 pb-8 md:min-h-[calc(100svh-96px)] md:gap-12 md:px-12 lg:flex-row-reverse lg:gap-16 lg:pt-8 lg:pb-12">
        <Skeleton className="h-[46svh] min-h-[300px] shrink-0 rounded-3xl sm:h-[52svh] lg:h-[max(610px,calc(100svh-176px))] lg:w-[45%] lg:rounded-[32px] xl:w-2/5" />
        <div className="flex flex-1 flex-col pt-2 lg:py-4">
          <Skeleton className="mb-7 h-4 w-16 rounded-md md:mb-9" />
          <div className="mb-8 space-y-2 lg:mb-4">
            <Skeleton className="h-9 w-5/6 rounded-xl sm:h-12 md:h-16" />
            <Skeleton className="h-9 w-3/5 rounded-xl sm:h-12 md:h-16" />
            <Skeleton className="mt-5 h-4 w-full max-w-xl rounded-md md:h-6" />
            <Skeleton className="h-4 w-2/3 rounded-md md:h-6" />
          </div>
          <div className="mt-auto grid gap-6 pt-5 md:grid-cols-2 md:gap-y-8 lg:grid-cols-4">
            {[0, 1, 2, 3].map(i => (
              <div key={i}>
                <Skeleton className="mb-4 h-3 w-16 rounded-md" />
                <Skeleton className="h-7 w-24 rounded-md" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-12 h-14 w-56 rounded-full" />
          <Skeleton className="mt-3 h-5 w-3/4 rounded-md" />
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 bg-page p-5 pb-[calc(1.2rem+env(safe-area-inset-bottom))] md:hidden">
        <Skeleton className="mx-auto h-11 max-w-lg rounded-full" />
      </div>
    </Loading>
  );
}
