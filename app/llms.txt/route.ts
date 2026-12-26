import { guidePath, guides } from '@/lib/guides';
import { DELIVERY, PLANS } from '@/lib/plans';
import { absoluteUrl, STUDIO } from '@/lib/seo';

export const dynamic = 'force-static';

export function GET() {
  const plans = PLANS.map((plan) => {
    const group = plan.extraPersonPrice
      ? `$${plan.extraPersonPrice} per additional person.`
      : 'Two people included.';
    return `- [${plan.name}](${absoluteUrl('/plan/' + plan.slug)}) — $${plan.price} USD, ${plan.duration} minutes, ${plan.photoCount.toLowerCase()}. ${plan.lens}. ${group}`;
  });

  return new Response(`# ${STUDIO.name}

> ${STUDIO.description}

## Tokyo photoshoot plans

${plans.join('\n')}

Edited photos arrive by private gallery ${DELIVERY}. Original JPEGs are included.

## [Tokyo photoshoot guides](${absoluteUrl('/guides')})

${guides.map(guide => `- [${guide.title}](${absoluteUrl(guidePath(guide.id))}) — ${guide.description}`).join('\n')}

## Locations and booking

- [Shibuya](${absoluteUrl('/locations/shibuya')}) — Crossing and nearby streets, no location fee.
- [Shinjuku](${absoluteUrl('/locations/shinjuku')}) — Neon and night portraits, no location fee.
- [Other Tokyo neighborhoods](${absoluteUrl('/locations')}) — Contact the studio to confirm availability and pricing before booking.
- [Book a session](${absoluteUrl('/book')}) — Check available dates and the final total before payment.
- [Studio and frequently asked questions](${absoluteUrl('/')})
- [About the photographers](${absoluteUrl('/about')}) — ${STUDIO.email}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
