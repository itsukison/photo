import { Loading, Skeleton } from '@/components/ui/Skeleton';

export default function AboutLoading() {
  return (
    <Loading label="Loading studio" className="min-h-screen px-4 pt-24 md:px-6 md:pt-32">
      <div className="mx-auto max-w-3xl">
        <Skeleton className="mb-4 h-4 w-36 rounded-md" />
        <div className="mb-8 md:mb-12">
          <Skeleton className="h-10 w-80 max-w-full rounded-xl md:h-15 md:w-[34rem]" />
          <Skeleton className="mt-1 h-9 w-20 rounded-xl min-[350px]:hidden" />
        </div>
        <Skeleton className="mb-12 aspect-[4/3] rounded-3xl md:mb-16 md:aspect-video" />
        <div className="space-y-3">
          <Skeleton className="h-4 rounded-md md:h-5" />
          <Skeleton className="h-4 rounded-md md:h-5" />
          <Skeleton className="h-4 w-3/4 rounded-md md:h-5" />
        </div>
      </div>
    </Loading>
  );
}
