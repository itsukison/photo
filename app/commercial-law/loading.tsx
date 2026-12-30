import { Loading, Skeleton } from '@/components/ui/Skeleton';

export default function DisclosureLoading() {
  return (
    <Loading label="Loading disclosure" className="min-h-screen px-5 pt-32 md:px-8 md:pt-40">
      <div className="mx-auto max-w-4xl">
        <Skeleton className="mb-20 h-9 w-[34rem] max-w-full rounded-xl md:mb-24 md:h-12" />
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="mb-12 grid gap-2 md:mb-16 md:grid-cols-[260px_1fr] md:gap-8">
            <Skeleton className="my-1 h-4 w-28 rounded-md md:h-5" />
            <Skeleton className="my-1 h-4 w-3/4 rounded-md md:h-5" />
          </div>
        ))}
      </div>
    </Loading>
  );
}
