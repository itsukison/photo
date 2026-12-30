import { Loading, Skeleton } from '@/components/ui/Skeleton';
import { MOBILE_HERO_LAYERS } from './hero';

export default function HomeLoading() {
  return (
    <Loading label="Loading Studio ON" className="overflow-hidden">
      <div className="relative -mt-[env(safe-area-inset-top)] flex min-h-[100svh] flex-col justify-center px-4 pt-[calc(5rem+env(safe-area-inset-top))] pb-10 md:mt-0 md:h-screen md:px-6 md:pt-24 md:pb-0">
        <Skeleton className="mx-auto my-1 h-2.5 w-40 rounded-full md:my-3" />
        <div className="mx-auto mt-4 grid w-full max-w-[16ch] gap-[.15em] text-[clamp(2.25rem,10vw,3.8rem)] md:mt-3 md:max-w-2xl md:gap-[.25em] md:text-[clamp(36px,6vw,68px)]">
          <Skeleton className="mx-auto h-[.8em] w-[7.5em] max-w-full rounded-xl md:w-[5em]" />
          <Skeleton className="mx-auto h-[.8em] w-[6em] rounded-xl md:w-[9em]" />
        </div>
        <div className="mx-auto mt-5 grid w-full max-w-[32ch] gap-2 py-1 text-sm md:hidden">
          <Skeleton className="h-3.5 rounded-md" />
          <Skeleton className="h-3.5 rounded-md" />
          <Skeleton className="mx-auto h-3.5 w-1/2 rounded-md" />
        </div>
        <div className="relative mt-6 h-[40svh] min-h-[250px] md:hidden">
          {MOBILE_HERO_LAYERS.map(layer => (
            <Skeleton key={layer.src} className={`absolute rounded-[28px] border border-black/5 ${layer.className}`} />
          ))}
        </div>
        <div className="mt-3 mb-8 hidden h-[350px] justify-center md:flex lg:items-center">
          {['-rotate-3 translate-y-4', '-rotate-2 translate-y-8', 'rotate-2 translate-y-2', 'rotate-3 translate-y-5', '-rotate-2 translate-y-11'].map(angle => (
            <Skeleton key={angle} className={`-mx-[30px] size-[220px] shrink-0 rounded-3xl border border-black/5 ${angle}`} />
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-3 md:mt-0 md:gap-4">
          <Skeleton className="h-11 w-38 rounded-full md:h-12 md:w-42" />
          <Skeleton className="h-11 w-36 rounded-full md:h-12 md:w-40" />
        </div>
      </div>
    </Loading>
  );
}
