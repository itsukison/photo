import { Loading, Skeleton } from '@/components/ui/Skeleton';
import s from './editorial.module.css';

export default function AlbumSkeleton({ location = false, longTitle = false }: { location?: boolean; longTitle?: boolean }) {
  return (
    <Loading label={location ? 'Loading location' : 'Loading guide'} className={`${s.page} min-h-screen pt-24 md:pt-32`}>
      <div className={`${s.hero} mx-auto max-w-[1400px] px-4 md:px-12`}>
        <div className={`${s.title} space-y-1 text-[clamp(28px,4.6vw,52px)]`}>
          <Skeleton className="h-[1.12em] w-[10.5em] max-w-full rounded-xl md:h-[1.02em]" />
          {!location && <Skeleton className={`h-[.96em] w-2/3 rounded-xl ${longTitle ? '' : 'min-[340px]:max-md:hidden xl:hidden'}`} />}
        </div>
        <Skeleton className={s.album} />
        <div className={s.summary}>
          <div className="space-y-2 py-1 max-md:mt-3.5">
            <Skeleton className="h-4 rounded-md md:h-5" />
            {!location && <Skeleton className="h-4 rounded-md md:h-5" />}
            <Skeleton className="h-4 rounded-md min-[360px]:hidden" />
            <Skeleton className="h-4 w-3/5 rounded-md md:h-5" />
          </div>
          {location && <Skeleton className="mt-6 hidden h-6 w-2/3 rounded-md md:block" />}
          <div className="mt-7 flex gap-6 max-md:order-2 max-md:mt-0">
            <Skeleton className="h-13 w-full rounded-full md:h-12 md:w-44" />
            <Skeleton className="hidden h-4 w-24 self-center rounded-md md:block" />
          </div>
        </div>
      </div>
    </Loading>
  );
}
