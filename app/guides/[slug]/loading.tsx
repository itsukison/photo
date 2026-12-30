'use client';

import { useParams } from 'next/navigation';
import AlbumSkeleton from '@/components/editorial/AlbumSkeleton';
import { Loading, Skeleton } from '@/components/ui/Skeleton';
import e from '@/components/editorial/editorial.module.css';
import s from '../guides.module.css';

export default function GuideLoading() {
  const { slug } = useParams();
  if (slug !== 'tokyo-photoshoot-prices') return <AlbumSkeleton longTitle={slug === 'tokyo-surprise-proposal' || slug === 'what-to-wear-tokyo-photoshoot'} />;
  return (
    <Loading label="Loading prices" className={`${e.page} min-h-screen pt-24 md:pt-32`}>
      <div className={s.wrap}>
        <div className={`${e.split} ${s.pricing}`}>
          <div>
            <Skeleton className="h-8 w-5/6 rounded-xl md:h-13" />
            <Skeleton className="mt-4 h-4 rounded-md" />
            <Skeleton className="mt-2 h-4 w-3/5 rounded-md" />
            <Skeleton className="mt-6 h-13 rounded-full md:hidden" />
          </div>
          <div className={e.plans}>
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} className={e.plan}>
                <div className="w-1/2 space-y-2">
                  <Skeleton className="h-5 rounded-md" />
                  <Skeleton className="h-4 w-3/4 rounded-md" />
                </div>
                <Skeleton className="h-12 w-28 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Loading>
  );
}
