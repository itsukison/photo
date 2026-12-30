'use client';

import { useParams } from 'next/navigation';
import AlbumSkeleton from '@/components/editorial/AlbumSkeleton';
import { Loading, Skeleton } from '@/components/ui/Skeleton';

export default function LocationLoading() {
  const { slug } = useParams();
  if (slug === 'shibuya') return <AlbumSkeleton location />;
  return (
    <Loading label="Loading location" className="mx-auto min-h-screen max-w-[1400px] px-4 pt-24 md:px-12 md:pt-32">
      <Skeleton className="mb-6 h-4 w-60 rounded-md" />
      <Skeleton className="mb-4 h-4 w-36 rounded-md" />
      <Skeleton className="h-[clamp(28px,4.6vw,52px)] max-w-3xl rounded-xl" />
      <Skeleton className="mt-1 h-[clamp(24px,4.35vw,50px)] w-1/2 max-w-sm rounded-xl md:max-lg:hidden" />
      <div className="mt-8 grid gap-8 md:mt-12 md:gap-10 lg:grid-cols-2">
        <Skeleton className="aspect-[4/5] rounded-3xl md:aspect-[16/12] lg:aspect-[5/6] lg:max-h-[460px]" />
        <div className="space-y-3">
          <Skeleton className="h-5 rounded-md" />
          <Skeleton className="h-5 rounded-md" />
          <Skeleton className="h-5 w-3/4 rounded-md" />
          <Skeleton className="mt-8 h-12 w-48 rounded-full" />
        </div>
      </div>
    </Loading>
  );
}
