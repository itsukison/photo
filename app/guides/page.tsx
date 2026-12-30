import type { Metadata } from 'next';
import Image from '@/components/ui/StudioImage';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import e from '@/components/editorial/editorial.module.css';
import JsonLd from '@/components/JsonLd';
import { guidePath, guides } from '@/lib/guides';
import { absoluteUrl, breadcrumbJsonLd } from '@/lib/seo';
import s from './guides.module.css';

const title = 'Tokyo photoshoot guides';
const description = 'Plan your Tokyo photoshoot with Studio ON. Compare prices and neighborhoods, explore solo and couple portraits, and find poses and outfits for your shoot.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: '/guides' },
  openGraph: { title, description, type: 'website', url: '/guides', images: [guides[0].frames[0].src] },
  twitter: { card: 'summary_large_image', title, description, images: [guides[0].frames[0].src] },
};

export default function GuidesPage() {
  return (
    <main className={`${e.page} bg-[#fcfcfc] text-black pt-28 md:pt-32 pb-16 md:pb-24`}>
      <div className={s.wrap}>
        <h1 className={s.title}>{title}</h1>
        <ul className={s.index}>
          {guides.map(({ id, label, frames }, i) => (
            <li key={id}>
              <Link href={guidePath(id)}>
                <div className={s.photo}>
                  <Image src={frames[0].src} alt={frames[0].alt} fill priority={i < 2} sizes={i === 0
                    ? '(max-width: 767px) 95vw, (max-width: 1024px) 31vw, 330px'
                    : '(max-width: 767px) 80px, (max-width: 1024px) 31vw, 330px'} />
                </div>
                <h2>{label} <ArrowUpRight aria-hidden size={17} /></h2>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description,
        url: absoluteUrl('/guides'),
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: guides.map(({ id, title }, i) => ({
            '@type': 'ListItem', position: i + 1, name: title, url: absoluteUrl(guidePath(id)),
          })),
        },
      }} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: title, path: '/guides' }])} />
    </main>
  );
}
