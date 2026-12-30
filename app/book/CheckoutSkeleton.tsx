import { Loading, Skeleton } from '@/components/ui/Skeleton';

export default function CheckoutSkeleton({ verifying = false }: { verifying?: boolean }) {
  return (
    <Loading label={verifying ? 'Verifying payment' : 'Loading checkout'}
      className="mx-auto min-h-screen max-w-xl px-4 pt-36 md:px-6 md:pt-44">
      {verifying && <Skeleton className="mx-auto mb-8 size-24 rounded-full" />}
      <Skeleton className="mx-auto mb-4 h-9 w-80 max-w-full rounded-xl md:h-10" />
      <div className="mx-auto mb-10 grid max-w-md gap-2 py-1">
        <Skeleton className="h-4 rounded-md" />
        <Skeleton className="h-4 rounded-md" />
        <Skeleton className="mx-auto h-4 w-2/3 rounded-md" />
      </div>
      {verifying && <Skeleton className="mx-auto mb-10 h-32 w-56 rounded-2xl" />}
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Skeleton className="h-14 rounded-full sm:w-54" />
        <Skeleton className="h-14 rounded-full sm:w-50" />
      </div>
    </Loading>
  );
}
