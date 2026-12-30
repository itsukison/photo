'use client';

import { useRef, useEffect, useState } from 'react';
import { useScroll, useTransform, motion } from 'motion/react';
import Image from '@/components/ui/StudioImage';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const TESTIMONIALS = [
  {
    index: '01',
    quote: 'I’m usually camera-shy, but this felt so natural. I didn’t know I could look that confident in photos.',
    name: 'Sarah Jenkins',
    avatar: '/testimonials/avatar-coast.webp',
    backdrop: '/testimonials/crossing.webp',
    crop: 'origin-top-right scale-[2.4]',
    base: 'bg-[#254c40]',
    tint: 'from-[#0e342c]/90 via-[#24503e]/50 to-[#0a261e]/90',
  },
  {
    index: '02',
    image: '/testimonials/crossing.webp',
    alt: 'Two friends laughing at Shibuya Crossing',
  },
  {
    index: '03',
    quote: 'I’ve done shoots in New York and LA, but I’ve never had photos come out looking this cinematic.',
    name: 'Marcus Bell',
    avatar: '/testimonials/avatar-camera.webp',
    backdrop: '/testimonials/neon-sign.webp',
    crop: 'origin-top-left scale-[2.1] -translate-y-[28%]',
    base: 'bg-[#9c431c]',
    tint: 'from-[#783005]/95 via-[#b14308]/50 to-[#4b1b07]/90',
  },
  {
    index: '04',
    quote: 'Finally, photos that don’t look forced. I’m obsessed with how these turned out!',
    name: 'Emily Thompson',
    avatar: '/testimonials/avatar-sunset.webp',
    backdrop: '/testimonials/vending-lights.webp',
    crop: 'origin-top-right scale-[3.1] -translate-y-[64%]',
    base: 'bg-[#213f58]',
    tint: 'from-[#0c263f]/95 via-[#184883]/30 to-[#0a162e]/90',
  },
  {
    index: '05',
    image: '/testimonials/neon.webp',
    position: 'object-[center_28%]',
    alt: 'Friends posing back to back under a red neon sign in Tokyo',
  },
] as const;

type Card = (typeof TESTIMONIALS)[number];

function CardContent({ card }: { card: Card }) {
  if ('image' in card) {
    return (
      <Image
        src={card.image}
        alt={card.alt}
        fill
        unoptimized
        className={cn('object-cover', 'position' in card && card.position)}
      />
    );
  }

  return (
    <>
      {/* Only the street lights at the top of each photo show behind the text. */}
      <div aria-hidden="true" className={cn('absolute inset-0 isolate overflow-hidden', card.base)}>
        <Image
          src={card.backdrop}
          alt=""
          unoptimized
          fill
          className={cn('object-cover object-top mix-blend-luminosity opacity-55 blur-[0.75px]', card.crop)}
        />
        <div className={cn('absolute inset-0 bg-linear-to-b', card.tint)} />
      </div>
      <p className="relative text-[17px] md:text-[clamp(16px,1.8vw,22px)] font-medium leading-[1.32] md:leading-[1.3] tracking-tight">
        &ldquo;{card.quote}&rdquo;
      </p>
      <div className="relative flex items-center gap-3">
        {/* Decorative, generated avatars. No reviewer portraits are on file. */}
        <Image
          src={card.avatar}
          alt=""
          width={40}
          height={40}
          unoptimized
          className="size-10 shrink-0 rounded-full ring-1 ring-white/30"
        />
        <p className="font-semibold text-sm md:text-base leading-tight">{card.name}</p>
      </div>
    </>
  );
}

export default function TestimonialsScroll() {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    if (isMobile) return;

    const update = () => {
      if (!trackRef.current) return;
      const trackW = trackRef.current.scrollWidth;
      const viewW = window.innerWidth;
      setOffset(Math.max(0, trackW - viewW + (viewW > 768 ? 128 : 64)));
    };

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [isMobile]);

  const x = useTransform(scrollYProgress, [0.05, 0.9], [0, -offset]);

  if (isMobile) {
    return (
      <section className="bg-[#fcfcfc] px-4 pb-16 pt-12">
        <div className="mb-6">
          <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-notion-text-muted">
            Client Stories
          </span>
          <h2 className="mt-2 text-[clamp(28px,8vw,44px)] font-medium tracking-tight text-notion-text leading-[1.02]">
            What our clients say.
          </h2>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory hide-scrollbar -mx-1 px-1">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.index}
              className={cn(
                'snap-start shrink-0 w-[82vw] min-w-[280px] max-w-[340px] h-[310px] rounded-[1.7rem] overflow-hidden p-6 flex flex-col justify-between relative',
                'image' in t ? 'bg-notion-bg-hover' : 'text-white'
              )}
            >
              <CardContent card={t} />
            </article>
          ))}
        </div>

        <div className="mt-5 flex justify-between items-center">
          <span className="text-notion-text-muted text-[11px] font-semibold tracking-[0.18em] uppercase">Est. 2024</span>
          <span className="text-notion-text-muted text-[11px] font-semibold tracking-[0.18em] uppercase">Tokyo</span>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative h-[300vh] bg-[#fcfcfc]"
    >
      {/* pt-24 = 96px ensures content starts below the fixed navbar */}
      <div className="sticky top-0 h-screen flex flex-col justify-between overflow-hidden pt-24 pb-10 px-8 md:px-16">

        {/* Header */}
        <div className="flex items-end justify-between flex-shrink-0">
          <div>
            <span className="text-notion-text-muted text-xs font-medium tracking-[0.2em] uppercase">
              Client Stories
            </span>
            <h2 className="mt-2 text-[clamp(28px,4vw,52px)] font-medium tracking-tight text-notion-text leading-[1.05]">
              What our clients say.
            </h2>
          </div>
          <span className="text-notion-text-muted text-sm font-medium hidden md:block italic">
            Scroll to explore →
          </span>
        </div>

        {/* Horizontal Track */}
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex gap-6 md:gap-8 items-stretch will-change-transform flex-shrink-0"
        >
          {TESTIMONIALS.map((t) => (
            <div
              key={t.index}
              className={cn(
                'flex-shrink-0 w-[80vw] md:w-[380px] lg:w-[420px] h-[300px] md:h-[340px] rounded-[2rem] overflow-hidden flex flex-col justify-between p-8 md:p-10 relative',
                'image' in t ? 'bg-notion-bg-hover' : 'text-white'
              )}
            >
              <CardContent card={t} />
            </div>
          ))}
        </motion.div>

        {/* Bottom anchor — Swiss grid */}
        <div className="flex justify-between items-center flex-shrink-0">
          <span className="text-notion-text-muted text-xs font-medium tracking-widest uppercase">
            Est. 2024
          </span>
          <span className="text-notion-text-muted text-xs font-medium tracking-widest uppercase">
            Tokyo
          </span>
        </div>

      </div>
    </section>
  );
}
