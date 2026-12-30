import Image from '@/components/ui/StudioImage';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import FAQ from '@/components/FAQ';
import type { LocationContent } from '@/lib/locations-content';
import { findPlanBySlug, PLANS } from '@/lib/plans';
import PhotoAlbum from '@/components/editorial/PhotoAlbum';
import Poses from './Poses';
import s from '@/components/editorial/editorial.module.css';

const quick = findPlanBySlug('quick')!;
const fisheye = findPlanBySlug('fisheye')!;
const heading = 'text-[clamp(28px,4vw,44px)] font-medium tracking-tight leading-[1.05]';

export default function Shibuya({ location, nearby }: {
  location: LocationContent;
  nearby: LocationContent[];
}) {
  const frames = [
    { src: location.heroImage, alt: location.heroAlt, focusY: 32 },
    { src: '/crossing_yellow.JPG', alt: 'Two travelers at Shibuya Crossing in daylight' },
    ...location.galleryImages.filter(frame => frame.src !== '/crossingjeans1.JPG'),
  ];
  return (
    <main className={`${s.page} bg-[#fcfcfc] text-black selection:bg-black selection:text-white pt-24 md:pt-32`}>
      <div className="max-w-[1400px] mx-auto px-4 md:px-12">
        <header className={s.hero}>
          <h1 className={`${s.title} text-[clamp(28px,4.6vw,52px)] leading-[1.02] font-medium tracking-tight`}>Shibuya photoshoot</h1>
          <PhotoAlbum label="Shibuya Crossing portfolio" frames={frames} />
          <div className={s.summary}>
            <p className="text-[17px] md:text-[19px] leading-[1.55] text-notion-text">
              {location.intro}
            </p>
            <p className={s.prices}>
              <span>Portrait from ${quick.price}</span>
              <span>Fish-eye from ${fisheye.price}</span>
            </p>
            <div className={s.actions}>
              <Link className={s.primary} href="/book">Book a session <ArrowRight size={16} aria-hidden /></Link>
              <a className={s.secondary} href="#sessions"><span className="hidden md:inline">Compare plans</span>
                <span className="md:hidden">See plans from ${quick.price}</span> <ArrowDown size={16} aria-hidden /></a>
            </div>
          </div>
        </header>

        <section className={`${s.section} ${s.split}`} id="sessions">
          <div>
            <h2 className={heading}>Plans &amp; pricing</h2>
            <p className={s.lead}>Select Shibuya when booking. All prices are in USD with no extra location fee.</p>
          </div>
          <ul className={s.plans}>
            {PLANS.map(plan => (
              <li key={plan.slug} className={s.plan}>
                <div>
                  <h3 className="text-lg md:text-xl font-medium tracking-tight">
                    <Link href={`/plan/${plan.slug}`}>{plan.name.replace(/ Session$/, '')}<ArrowUpRight size={15} aria-hidden /></Link>
                  </h3>
                  <p>{plan.duration} min · {plan.photoCount.toLowerCase()}</p>
                </div>
                <Link className={s.book} aria-label={`Book ${plan.name} for $${plan.price} USD`} href={`/book?plan=${plan.slug}`}>
                  Book · ${plan.price}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${s.section} ${s.route}`} id="guide">
          <div className={s.daylight}>
            <Image src="/blackman_crossing.JPG" alt="Daytime fish-eye portrait with the billboards of Shibuya Crossing overhead" fill sizes="(max-width: 767px) 95vw, 43vw" />
          </div>
          <div>
            <h2 className={heading}>Where we shoot in Shibuya</h2>
            <ul className={s.spots}>
              {location.spots.map(spot => <li key={spot.name}>
                <h3>{spot.name}</h3><p>{spot.description}</p>
              </li>)}
            </ul>
            <h3 className="mt-7 text-lg md:text-xl font-medium tracking-tight">Best time for photos</h3>
            <p className={s.timing}>{location.bestTime}</p>
          </div>
        </section>
        <Poses />
      </div>

      <div className={s.questions}>
        <FAQ items={location.faq} title="Shibuya photoshoot FAQ" eyebrow="" />
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-12">
        <section className={`${s.section} ${s.more}`}>
          <div>
            <h2 className={heading}>More Tokyo locations</h2>
            <Link href="/locations" className={s.secondary}>See all locations <ArrowRight size={16} aria-hidden /></Link>
          </div>
          {nearby.map(place => (
            <Link key={place.slug} href={`/locations/${place.slug}`} className={s.nearby}>
              <div><Image src={place.heroImage} alt={place.heroAlt} fill sizes="(max-width: 767px) 76px, 21vw" /></div>
              {place.name} <ArrowUpRight size={16} aria-hidden />
              {!place.bookableOnline && <span>On request</span>}
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
