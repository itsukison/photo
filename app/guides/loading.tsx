import { Loading, Skeleton } from '@/components/ui/Skeleton';
import e from '@/components/editorial/editorial.module.css';
import s from './guides.module.css';

export default function GuidesLoading() {
  return (
    <Loading label="Loading guides" className={`${e.page} min-h-screen pt-28 md:pt-32`}>
      <div className={s.wrap}>
        <div className={s.title}>
          <Skeleton className="h-[1.12em] w-[12em] max-w-full rounded-xl md:h-[1.02em]" />
          <Skeleton className="mt-1 h-[.96em] w-24 rounded-xl min-[380px]:hidden" />
        </div>
        <ul className={s.index} aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i}>
              <div className={i === 0 ? 'block' : 'flex items-center gap-4 md:block'}>
                <Skeleton className={s.photo} />
                <Skeleton className={i === 0 ? 'mt-4 h-6 w-4/5 rounded-md' : 'h-5 w-3/5 rounded-md md:mt-4'} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Loading>
  );
}
