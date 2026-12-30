import type { Metadata } from 'next';
import Image from '@/components/ui/StudioImage';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import FAQ from '@/components/FAQ';
import JsonLd from '@/components/JsonLd';
import PhotoAlbum from '@/components/editorial/PhotoAlbum';
import e from '@/components/editorial/editorial.module.css';
import { type Guide, guides, guideById, guidePath, guideSlugs } from '@/lib/guides';
import { findPlanBySlug } from '@/lib/plans';
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, SITE_URL, STUDIO } from '@/lib/seo';
import ExampleGallery from '../ExampleGallery';
import s from '../guides.module.css';

type Props = { params: Promise<{ slug: string }> };
const heading = 'text-[clamp(28px,4vw,44px)] font-medium tracking-tight leading-[1.05]';
const message = 'I’m planning a surprise proposal in Tokyo on [date] around [time]. We’ll be near [place]. Can we agree on a meeting point, a signal and a backup spot? Please reply via [safe contact method].';
const email = `mailto:${STUDIO.email}?subject=Tokyo%20proposal&body=${encodeURIComponent(message)}`;

// Reject unknown URLs before a streaming loading boundary sends a 200.
export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(({ id }) => ({ slug: guideSlugs[id] }));
}

function getGuide(slug: string) {
  const guide = guides.find(({ id }) => guideSlugs[id] === slug);
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, title, description, frames } = getGuide((await params).slug);
  const url = guidePath(id);
  const images = [{ url: frames[0].src, alt: frames[0].alt }];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: 'article', title, description, images, url },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

function GuideHero({ guide }: { guide: Guide }) {
  const { id, title, frames, intro } = guide;
  const proposal = id === 'proposal';
  const from = Math.min(...guide.plans.map(slug => {
    const plan = findPlanBySlug(slug)!;
    return plan.price + (id === 'couple' ? plan.extraPersonPrice : 0);
  }));
  const planning = ['poses', 'outfits', 'locations'].includes(id);
  return (
    <header className={e.hero}>
      <h1 className={`${s.title} ${e.title}`}>{title}</h1>
      <PhotoAlbum label={title} frames={frames} />
      <div className={e.summary}>
        <p className={s.intro}>{intro}</p>
        <div className={`${e.actions} ${s.actions}`}>
          {proposal ? <a className={`${e.primary} ${s.proposal}`} href={email}>Plan a proposal <ArrowUpRight size={16} aria-hidden /></a>
            : planning ? <a className={e.primary} href="#examples">{id === 'locations' ? 'Compare locations' : 'See examples'} <ArrowDown size={16} aria-hidden /></a>
            : <Link className={e.primary} href="/book">Book a session <ArrowRight size={16} aria-hidden /></Link>}
          <a className={e.secondary} href="#sessions">
            <span className="hidden md:inline">See prices</span>
            <span className="md:hidden">{proposal ? 'See prices' : `See plans from $${from}`}</span>
            <ArrowDown size={16} aria-hidden />
          </a>
        </div>
      </div>
    </header>
  );
}

function Sessions({ guide }: { guide: Guide }) {
  const priceList = guide.id === 'prices';
  const forTwo = guide.id === 'couple' || guide.id === 'proposal';
  return (
    <section className={`${e.split} ${priceList ? s.pricing : e.section}`} id="sessions">
      <div>
        {priceList ? <h1 className={s.title}>{guide.title}</h1>
          : <h2 className={heading}>{forTwo ? 'Prices for two' : 'Plans & pricing'}</h2>}
        <p className={`${e.lead} ${priceList ? 'hidden md:block' : ''}`}>{priceList ? guide.intro : forTwo
          ? 'Select two people when booking to see these USD totals before extras.'
          : 'Prices are in USD for one person. Choose Shibuya or Shinjuku at no extra cost.'}</p>
        {priceList && <>
          <p className={`${e.lead} md:hidden`}>Prices in USD before extras. Shibuya and Shinjuku are included.</p>
          <fieldset className={s.party}>
            <legend className="sr-only">Show prices for</legend>
            <label><input type="radio" name="party" value="solo" defaultChecked className="sr-only" />Solo</label>
            <label><input type="radio" name="party" value="two" className="sr-only" />For two</label>
          </fieldset>
        </>}
        {!priceList && <Link href={guidePath('prices')} className={e.secondary}>Compare all prices <ArrowRight size={16} aria-hidden /></Link>}
      </div>
      <ul className={e.plans}>
        {guide.plans.map(slug => {
          const plan = findPlanBySlug(slug)!;
          const total = plan.price + plan.extraPersonPrice;
          const name = plan.name.replace(/ Session$/, '');
          return (
            <li key={slug} className={`${e.plan} ${slug === 'couple' ? s.forTwo : ''}`}>
              <div>
                <h3 className="text-lg md:text-xl font-medium tracking-tight">
                  <Link href={`/plan/${slug}`}>{name}<ArrowUpRight size={15} aria-hidden /></Link>
                </h3>
                <p>{plan.duration} min · {plan.photoCount.toLowerCase()}</p>
                {priceList && <p className={s.totals}>{slug !== 'couple' && <span>Solo ${plan.price}</span>}<span>For two ${total}</span></p>}
              </div>
              <Link className={e.book} href={`/book?plan=${slug}`}>
                <span>Book<span className="sr-only"> {plan.name}</span></span>
                {priceList ? <>
                  <ArrowRight size={15} aria-hidden className="hidden md:block" />
                  <span className={s.soloPrice}>· ${plan.price}</span>
                  <span className={s.twoPrice}>· ${total}</span>
                </> : `· $${forTwo ? total : plan.price}`}
              </Link>
            </li>
          );
        })}
      </ul>
      {priceList && <p className={s.reminder}>Choose two people in the booking form for these totals.</p>}
    </section>
  );
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  const { id, title, description, frames, examples, questions } = guide;
  const path = guidePath(id);
  return (
    <main className={`${e.page} bg-[#fcfcfc] text-black selection:bg-black selection:text-white pt-24 md:pt-32`}>
      <article>
        <div className={s.wrap}>
          {id === 'prices' ? <Sessions guide={guide} /> : <GuideHero guide={guide} />}
          <section id="examples" className={e.section}>
            <ExampleGallery key={id} count={examples.length} heading={<h2 className={heading}>{guide.section}</h2>}>
              {examples.map(({ title, photo, text, location }) => (
                <li key={title}>
                  <div className={s.photo}><Image src={photo.src} alt={photo.alt} fill sizes={examples.length === 2
                    ? '(max-width: 767px) 95vw, 48vw' : '(max-width: 767px) 95vw, 32vw'} /></div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {location && <Link className={e.secondary} href={`/locations/${location}`}>
                    {location === 'shibuya' ? 'Shibuya' : 'Shinjuku'} photoshoot <ArrowRight size={16} aria-hidden />
                  </Link>}
                </li>
              ))}
            </ExampleGallery>
          </section>
          {id === 'proposal' && <section className={`${e.section} ${e.split}`}>
            <h2 className={heading}>What to send us</h2>
            <div>
              <blockquote className={s.intro}>{message}</blockquote>
              <a className={e.secondary} href={email}>Open email draft <ArrowUpRight size={16} aria-hidden /></a>
            </div>
          </section>}
          {id !== 'prices' && <Sessions guide={guide} />}
        </div>
        <div className={`${e.questions} ${e.section}`}>
          <FAQ items={questions} title="Common questions" eyebrow="" />
        </div>
      </article>
      <div className={s.wrap}>
        <section className={e.more}>
          <div>
            <h2 className={heading}>Plan your shoot</h2>
            <Link href="/guides" className={e.secondary}>All Tokyo guides <ArrowRight size={16} aria-hidden /></Link>
          </div>
          {guide.related.map(guideById).map(({ id, label, frames }) => (
            <Link href={guidePath(id)} key={id} className={e.nearby}>
              <div><Image src={frames[0].src} alt={frames[0].alt} fill sizes="(max-width: 767px) 76px, (max-width: 900px) 45vw, 23vw" /></div>
              {label} <ArrowUpRight size={16} aria-hidden />
            </Link>
          ))}
        </section>
      </div>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Article',
        headline: title, description, inLanguage: 'en', mainEntityOfPage: absoluteUrl(path),
        image: frames.map(photo => absoluteUrl(photo.src)),
        author: { '@id': SITE_URL + '/#studio', '@type': 'Organization', name: STUDIO.name, url: SITE_URL },
        publisher: { '@id': SITE_URL + '/#studio' },
        isPartOf: { '@type': 'CollectionPage', url: absoluteUrl('/guides') },
        mentions: guide.plans.map(slug => ({
          '@type': 'Service', name: findPlanBySlug(slug)!.name, url: absoluteUrl('/plan/' + slug),
        })),
      }} />
      <JsonLd data={faqJsonLd(questions)} />
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' }, { name: 'Tokyo photoshoot guides', path: '/guides' }, { name: title, path },
      ])} />
    </main>
  );
}
