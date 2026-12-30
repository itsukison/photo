import { guidePath, type GuideId } from '@/lib/guides';
import { DELIVERY, type Plan } from '@/lib/plans';
import Link from 'next/link';
import Image from '@/components/ui/StudioImage';
import { ArrowRight } from 'lucide-react';

const planningLinks: Record<Plan['slug'], [GuideId, string]> = {
  quick: ['solo', 'Solo photoshoot guide'],
  portrait: ['outfits', 'What to wear'],
  fisheye: ['poses', 'Posing ideas'],
  signature: ['night', 'Night photoshoot guide'],
  couple: ['couple', 'Compare options for two'],
};

const secondaryImages: Record<Plan['slug'], string[]> = {
  quick: ['/neonvandingportrait1.jpg', '/neonvandingportrait3.jpg'],
  portrait: ['/redneonportrait1.jpg', '/redneonportrait2.jpg'],
  fisheye: ['/crossing_family.JPG', '/crossingfriendship1.jpg'],
  signature: ['/blackman.JPG', '/crossingsinglemain2.JPG'],
  couple: ['/mighty_main.JPG', '/crossingcouple1.JPG'],
};

export default function PlanDetails({ plan, imageSrc }: { plan: Plan; imageSrc: string }) {
  const [guideId, guideLabel] = planningLinks[plan.slug];
  const secondaryGallery = secondaryImages[plan.slug];

  return (
    <main className="bg-[#fcfcfc] text-notion-text selection:bg-notion-text selection:text-white pt-[84px] md:pt-[96px] pb-28 md:pb-0 font-sans">
      {/* Hero Section */}
      <section className="min-h-[calc(100svh-84px)] md:min-h-[calc(100svh-96px)] flex flex-col lg:flex-row px-4 md:px-12 pb-8 lg:pb-12 pt-4 lg:pt-8 gap-8 md:gap-12 lg:gap-16 max-w-[2000px] mx-auto">
        {/* Left: Typography & Grid */}
        <div className="order-2 lg:order-1 flex-1 flex flex-col justify-between pt-2 lg:pt-4 lg:pb-4">
          <div>
            <Link href="/#plans" className="inline-flex items-center gap-2 text-[11px] font-bold text-notion-text opacity-70 hover:opacity-100 transition-opacity uppercase tracking-[0.2em] mb-6 md:mb-8 lg:mb-8">
              <ArrowRight className="rotate-180" size={14} />
              Back
            </Link>
          </div>

          <div className="mb-8 lg:mb-4">
            <h1
              className="text-[44px] sm:text-[56px] md:text-[80px] lg:text-[5.5vw] xl:text-[80px] leading-[0.92] tracking-tighter font-medium text-black uppercase lg:-ml-1 mb-4 md:mb-5 lg:mb-6"
            >
              {plan.name}
            </h1>

            <p
              className="text-base sm:text-lg md:text-[22px] lg:text-[24px] text-notion-text-muted leading-[1.4] font-medium max-w-xl"
            >
              {plan.description}
            </p>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-6 md:gap-y-8 gap-x-5 md:gap-x-6 border-t border-black/10 pt-5 md:pt-6 lg:pt-6 mt-auto"
          >
            {/* DURATION */}
            <div>
              <div className="text-[10px] font-bold text-notion-text-muted uppercase tracking-[0.2em] mb-2.5 md:mb-4">Duration</div>
              <div className="text-lg md:text-xl lg:text-2xl font-medium tracking-tight text-black">{plan.duration} Mins</div>
            </div>

            {/* LOCATION */}
            <div>
              <div className="text-[10px] font-bold text-notion-text-muted uppercase tracking-[0.2em] mb-2.5 md:mb-4">Location</div>
              <div className="text-base md:text-lg font-medium tracking-tight text-black leading-snug">
                <Link href="/locations/shibuya" className="underline underline-offset-4">Shibuya</Link> /{' '}
                <Link href="/locations/shinjuku" className="underline underline-offset-4">Shinjuku</Link>
              </div>
            </div>

            {/* LENS */}
            <div>
              <div className="text-[10px] font-bold text-notion-text-muted uppercase tracking-[0.2em] mb-2.5 md:mb-4">Lens</div>
              <div className="flex items-center gap-2 flex-wrap min-h-[32px]">
                {plan.lens.split('+').map((part, idx, arr) => {
                  const lensName = part.trim();
                  const isPortrait = lensName.toLowerCase().includes('portrait');
                  const isFishEye = lensName.toLowerCase().includes('fish eye');

                  // Colour-code lenses so customers can tell sessions apart at a glance:
                  // Portrait = bright yellow, Fish Eye = mint.
                  const style = isPortrait
                    ? 'bg-[#FDE047] text-[#5c4600] border-[#EAB308]'
                    : isFishEye
                      ? 'bg-[#A7F3D0] text-[#065F46] border-[#6EE7B7]'
                      : 'bg-black/5 text-notion-text-muted border-transparent';

                  const displayLabel = isPortrait ? 'Portrait' : isFishEye ? 'Fish Eye' : lensName;

                  return (
                    <div key={displayLabel} className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] border ${style}`}>
                        {displayLabel}
                      </span>
                      {idx < arr.length - 1 && (
                        <span className="text-[10px] font-bold text-notion-text-muted opacity-60">
                          +
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DELIVERED */}
            <div>
              <div className="text-[10px] font-bold text-notion-text-muted uppercase tracking-[0.2em] mb-2.5 md:mb-4">Delivered</div>
              <div className="flex items-center min-h-[32px]">
                <span className="px-3 py-1 rounded-full bg-black/5 text-[10px] font-bold text-notion-text-muted uppercase tracking-[0.1em] border border-transparent">
                  {plan.photoCount}
                </span>
              </div>
            </div>

            {/* BOOK BUTTON */}
            <div className="pt-3 lg:pt-4 col-span-1 md:col-span-2 lg:col-span-4">
              <div className="flex items-center gap-5">
                <Link
                  href={`/book?plan=${plan.slug}`}
                  className="flex-1 lg:flex-none lg:w-max px-4 sm:px-10 h-14 rounded-full bg-black text-white flex items-center justify-center text-[12px] font-bold uppercase tracking-[0.1em] hover:bg-black/80 transition-all text-center whitespace-nowrap shadow-lg shadow-black/10 active:scale-[0.98]"
                >
                  Book This Session
                </Link>
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-black/30 line-through leading-none mb-0.5">
                    ${plan.originalPrice}
                  </span>
                  <span className="text-2xl font-bold text-black leading-tight">
                    ${plan.price}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm text-notion-text-muted">
                {plan.extraPersonPrice ? `Price in USD for one person. Add $${plan.extraPersonPrice} per extra person.` : 'Price in USD for two people.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Editorial Image */}
        <div
          className="order-1 lg:order-2 lg:w-[45%] xl:w-[40%] h-[46svh] min-h-[300px] sm:h-[52svh] lg:h-[max(610px,calc(100svh-176px))] relative rounded-[24px] lg:rounded-[32px] overflow-hidden flex-shrink-0"
        >
          <Image
            src={imageSrc}
            alt={plan.name}
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {/* Editorial Enrichment Section */}
      <section className="px-4 md:px-12 py-16 md:py-24 lg:py-32 bg-[#fcfcfc] border-t border-black/10 mt-6 lg:mt-0">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 lg:gap-8">
          {/* Left Column: The Experience */}
          <div className="lg:col-span-6 flex flex-col pr-0 lg:pr-16">
            <h2 className="text-[11px] font-bold text-notion-text uppercase tracking-[0.2em] mb-8 md:mb-10 border-b border-black/10 pb-4">
              The Experience
            </h2>

            <div className="space-y-10 md:space-y-12">
              <div className="group">
                <div className="text-[10px] font-bold text-notion-text-muted mb-2.5 md:mb-3 uppercase tracking-[0.2em]">Phase 01</div>
                <h3 className="text-2xl md:text-3xl font-medium tracking-tight mb-3 text-black">Consultation</h3>
                <p className="text-base md:text-lg text-notion-text-muted leading-[1.5] font-medium max-w-md">
                  Choose Shibuya or Shinjuku at no extra cost. Tell us what you like about the photos you&rsquo;ve seen so we can plan a route with you.{' '}
                  <Link href={guidePath(guideId)} className="underline underline-offset-4">{guideLabel}</Link>
                </p>
              </div>

              <div className="group">
                <div className="text-[10px] font-bold text-notion-text-muted mb-2.5 md:mb-3 uppercase tracking-[0.2em]">Phase 02</div>
                <h3 className="text-2xl md:text-3xl font-medium tracking-tight mb-3 text-black">The Shoot</h3>
                <p className="text-base md:text-lg text-notion-text-muted leading-[1.5] font-medium max-w-md">
                  {plan.slug === 'couple'
                    ? 'Planning a surprise proposal in Tokyo? We agree on a discreet meeting point in advance so your partner can stay unaware until the moment. For engagement portraits, we guide you through poses together in English.'
                    : 'Your English-speaking photographer guides you through each pose, from where to look to what to do with your hands. If you feel camera-shy, try walking toward the camera first.'}
                </p>
              </div>

              <div className="group">
                <div className="text-[10px] font-bold text-notion-text-muted mb-2.5 md:mb-3 uppercase tracking-[0.2em]">Phase 03</div>
                <h3 className="text-2xl md:text-3xl font-medium tracking-tight mb-3 text-black">Editing</h3>
                <p className="text-base md:text-lg text-notion-text-muted leading-[1.5] font-medium max-w-md">
                  You&rsquo;ll receive {plan.photoCount.toLowerCase()} in a private gallery {DELIVERY}, along with the original JPEGs.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Included */}
          <div className="lg:col-span-5 lg:col-start-8 flex flex-col">
            <h2 className="text-[11px] font-bold text-notion-text uppercase tracking-[0.2em] mb-8 md:mb-10 border-b border-black/10 pb-4">
              Deliverables
            </h2>

            <ul className="flex flex-col border-t border-black/10 w-full mb-10 md:mb-12">
              {[
                'Professional creative direction',
                'All original JPEGs from session',
                plan.photoCount,
                "Locals' hidden architectural spots",
                'High-resolution cloud delivery',
                'Full commercial rights',
              ].map((item, i) => (
                <li key={i} className="py-4 md:py-5 border-b border-black/10 flex items-center justify-between group cursor-default">
                  <span className="text-base md:text-lg lg:text-xl font-medium tracking-tight text-notion-text group-hover:text-black transition-colors duration-300">
                    {item}
                  </span>
                </li>
              ))}
            </ul>

            {/* Style Reference Image */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              {secondaryGallery.map((src, idx) => (
                <div key={idx} className={`relative w-full ${idx === 0 ? 'aspect-[4/5]' : 'aspect-square mt-8'} rounded-[24px] overflow-hidden group`}>
                  <Image
                    src={src}
                    alt={`${plan.name} sample ${idx + 1}`}
                    sizes="(min-width: 1024px) 22vw, 48vw"
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 p-4 pb-[calc(env(safe-area-inset-bottom)+0.9rem)] md:hidden">
        <div className="mx-auto max-w-lg rounded-full border border-black/10 bg-white/95 p-1 shadow-[0_14px_40px_rgba(0,0,0,0.2)] backdrop-blur-md">
          <Link
            href={`/book?plan=${plan.slug}`}
            className="mobile-touch-target flex w-full items-center justify-center rounded-full bg-black px-6 text-sm font-semibold uppercase tracking-[0.08em] text-white"
          >
            Book This Plan&nbsp;&mdash;&nbsp;
            <span className="line-through text-white/40 font-medium mr-1">${plan.originalPrice}</span>
            ${plan.price}
          </Link>
        </div>
      </div>
    </main>
  );
}
