import type { Frame } from '@/components/editorial/PhotoAlbum';
import { DELIVERY, findPlanBySlug, type PlanSlug } from './plans';

const quick = findPlanBySlug('quick')!;
const portrait = findPlanBySlug('portrait')!;
const fish = findPlanBySlug('fisheye')!;
const signature = findPlanBySlug('signature')!;
const couple = findPlanBySlug('couple')!;

const photos = {
  neon: { focusY: 29, src: '/fullportraitmain.jpg', alt: 'Portrait framed by two red neon signs at night' },
  vending: { src: '/neonvandingportrait2.jpg', alt: 'Traveler in profile reaching toward a brightly lit vending machine' },
  walk: { src: '/neonvandingportrait4.jpg', alt: 'Full-length street portrait beside a row of vending machines' },
  solo: { focusY: 38, src: '/crossingjeans2.JPG', alt: 'Solo traveler in denim leaning toward the camera at Shibuya Crossing' },
  sunglasses: { focusY: 32, src: '/crossingsinglemain1.jpg', alt: 'Traveler in sunglasses posing against the lights of Shibuya Crossing' },
  hands: { focusY: 44, src: '/crossingsinglemain2.JPG', alt: 'Outstretched hands framing a face in a fish-eye portrait' },
  hair: { src: '/crossingjeans3.JPG', alt: 'Traveler lifting one hand to her hair beneath the Shibuya billboards' },
  red: { src: '/blackman.JPG', alt: 'Portrait in a dark jacket against red neon lettering' },
  daylight: { focusY: 42, src: '/blackman_crossing.JPG', alt: 'Wide daytime view of the Shibuya skyline curving around a traveler' },
  pink: { src: '/crossingpinkhair1.jpg', alt: 'Pink-haired traveler looking to the side at the crossing' },
  booth: { src: '/telephonejeans.JPG', alt: 'Traveler holding a green telephone receiver in a street phone booth' },
  pair: { focusY: 22, src: '/coupleproposal.jpg', alt: 'Couple in sunglasses leaning together in front of colorful signs' },
  glance: { focusY: 47, src: '/crossingcouple1.JPG', alt: 'Couple looking at each other under the signs at Shibuya Crossing' },
  hug: { focusY: 55, src: '/crossingcouple2.JPG', alt: 'Couple embracing at Shibuya Crossing after dark' },
  blue: { focusY: 40, src: '/mighty_main.JPG', alt: 'Two travelers in blue leaning together under a bright Tokyo sky' },
  night: { src: '/mighty_pink.JPG', alt: 'Two travelers framed by pink lights in a wide fish-eye photo' },
  jacket: { focusY: 18, src: '/mainportrait.jpg', alt: 'Navy and yellow sweatshirt lit by a vending machine' },
} satisfies Record<string, Frame>;

export const guideSlugs = {
  solo: 'tokyo-solo-photoshoot',
  couple: 'tokyo-couple-photoshoot',
  proposal: 'tokyo-surprise-proposal',
  night: 'tokyo-night-photoshoot',
  prices: 'tokyo-photoshoot-prices',
  locations: 'shibuya-vs-shinjuku',
  outfits: 'what-to-wear-tokyo-photoshoot',
  poses: 'tokyo-photoshoot-poses',
} as const;

export type GuideId = keyof typeof guideSlugs;
export type Guide = {
  id: GuideId;
  label: string;
  title: string;
  description: string;
  intro: string;
  frames: Frame[];
  section: string;
  examples: { title: string; text: string; photo: Frame; location?: 'shibuya' | 'shinjuku' }[];
  plans: PlanSlug[];
  questions: { question: string; answer: string }[];
  related: [GuideId, GuideId];
};

export const guidePath = (id: GuideId) => '/guides/' + guideSlugs[id];

export const guides: Guide[] = [
  {
    id: 'night', label: 'Night photoshoots', title: 'Tokyo night photoshoot',
    description: 'Plan a Tokyo night photoshoot around sunset, neon or full darkness. See sample portraits in Shibuya and Shinjuku and choose a lens for the light.',
    intro: 'For a blue sky and glowing signs, start just before sunset. For deep shadows and bright neon, book a time after dark.',
    frames: [photos.neon, photos.sunglasses, photos.vending, photos.night],
    section: 'Three ways to shoot after sunset',
    examples: [
      { title: 'Keep the sky in the frame', photo: photos.sunglasses, location: 'shibuya', text: 'At Shibuya Crossing, look up between the billboards. Start with a wide photo while there’s still color in the sky, then move closer as the signs brighten.' },
      { title: 'Find a softer light', photo: photos.vending, text: 'Stand beside a vending machine and turn slightly toward the display. The light reaches your face from the side, leaving the street behind you in shadow.' },
      { title: 'Fill the background with red', photo: photos.red, location: 'shinjuku', text: 'In Shinjuku, pick one bright sign for a close portrait. A dark jacket gives the red a clean edge. Step away from the sign if the color spills onto your face.' },
    ],
    plans: ['quick', 'portrait', 'signature'],
    questions: [
      { question: 'What time should I book for both daylight and neon?', answer: 'Look up sunset for your date in Tokyo and aim to start about 20 minutes before it. A 50-minute session gives you time on either side. The light depends on the weather and the available start times.' },
      { question: 'Can I get night photos in 30 minutes?', answer: 'Yes. Choose Quick Shot after dark for portrait photos in one small area. Choose Signature if you also want wide fish-eye views of the street.' },
      { question: 'Which lens shows more of Tokyo at night?', answer: 'A fish-eye lens fits the lights above you and the street below into one frame. A portrait lens keeps the emphasis on your face and the light nearest you.' },
    ],
    related: ['locations', 'outfits'],
  },
  {
    id: 'solo', label: 'Solo travelers', title: 'Tokyo solo photoshoot',
    description: 'Traveling alone in Tokyo? See how an English-speaking photographer guides a solo session, from your first pose to choosing a 30- or 50-minute walk.',
    intro: 'Your English-speaking photographer will show you where to stand, where to look and what to do with your hands.',
    frames: [photos.solo, photos.walk, photos.red, photos.daylight],
    section: 'Your first few frames',
    examples: [
      { title: 'Start with a small task', photo: photos.booth, text: 'Find something to do with your hands. Pick up a receiver, adjust your sleeve or tuck your hair back. Look at what you’re doing while we take the first photo.' },
      { title: 'Take a few slow steps', photo: photos.walk, text: 'Choose a point just past the photographer. Walk toward it and let your arms swing. On the second pass, glance toward the camera for one step.' },
      { title: 'Try a wider angle', photo: photos.daylight, location: 'shibuya', text: 'Once you’re comfortable, try a low fish-eye shot. Bring one hand close to the lens and keep your face near the center so the buildings curve around you.' },
    ],
    plans: ['quick', 'portrait', 'signature'],
    questions: [
      { question: 'Is 30 minutes enough for a solo photoshoot?', answer: `For one outfit and two or three nearby spots, the $${quick.price} Tokyo Quick Shot includes ${quick.photoCount.toLowerCase()}. If you prefer a slower start, Full Portrait gives you ${portrait.duration} minutes for $${portrait.price}.` },
      { question: 'Where can I start if I feel shy in a crowd?', answer: 'Ask to begin on a quieter side street. You can practice a few movements there before deciding whether to move toward Shibuya Crossing or busier Shinjuku signs.' },
      { question: 'Do I need to bring reference photos?', answer: 'No. If you have a favorite, show us one image and tell us what caught your eye. A detail like the low angle or the red light is enough.' },
    ],
    related: ['poses', 'prices'],
  },
  {
    id: 'couple', label: 'Couple photoshoots', title: 'Tokyo couple photoshoot',
    description: 'Compare Tokyo couple photoshoot packages for two, from a short portrait walk to a guided engagement session with both lenses. See prices and pose ideas.',
    intro: `Portraits for two start at $${quick.price + quick.extraPersonPrice} USD. The $${couple.price} Couple / Proposal Session includes both lenses and ${couple.photoCount.toLowerCase()}.`,
    frames: [photos.pair, photos.glance, photos.hug, photos.blue],
    section: 'Photos that feel like the two of you',
    examples: [
      { title: 'Look at each other', photo: photos.glance, location: 'shibuya', text: 'Turn toward each other and let your shoulders relax. One of you can quietly tell the other what you first noticed about them.' },
      { title: 'Close the gap', photo: photos.hug, text: 'Stand a little closer than you usually would for a selfie. Wrap an arm around your partner and let the lights behind you fill the space around your shoulders.' },
      { title: 'Play with perspective', photo: photos.blue, text: 'For a wide fish-eye photo, lean in at the same distance from the lens. Then try one person a step ahead for a more playful difference in scale.' },
    ],
    plans: ['quick', 'signature', 'couple'],
    questions: [
      { question: 'Do two people need two bookings?', answer: 'For a shared shoot, make one booking and select two people. Quick Shot and Signature charge for the second person. The Couple / Proposal Session includes both of you.' },
      { question: 'How is Signature different from the couple plan?', answer: `Both use portrait and fish-eye lenses. Signature costs $${signature.price + signature.extraPersonPrice} for two and includes ${signature.photoCount.toLowerCase()}. The $${couple.price} Couple / Proposal Session includes ${couple.photoCount.toLowerCase()} and advance coordination for a surprise proposal.` },
      { question: 'Can we take engagement photos if we’re already engaged?', answer: 'Yes. Tell us whether you want close portraits, wide street scenes or a detail like the ring. You can plan the walk together without arranging a surprise.' },
    ],
    related: ['proposal', 'outfits'],
  },
  {
    id: 'prices', label: 'Plans & prices', title: 'Tokyo photoshoot prices',
    description: `Compare all five Studio ON photoshoots in Tokyo from $${quick.price} USD. See totals for one or two people, session length, lenses and edited photo counts.`,
    intro: `Studio ON sessions start at $${quick.price} for one or $${quick.price + quick.extraPersonPrice} for two. Prices are in USD before optional extras. Shibuya and Shinjuku have no location fee.`,
    frames: [photos.night],
    section: 'What changes the price?',
    examples: [
      { title: 'Time', photo: photos.vending, text: `Quick Shot gives you ${quick.duration} minutes with a portrait lens. For $${portrait.price - quick.price} more for one person, Full Portrait adds ${portrait.duration - quick.duration} minutes and time for more stops.` },
      { title: 'Lenses', photo: photos.hands, text: `Fish Eye costs $${fish.price} for one and gives the street a curved look. Signature adds classic portraits for $${signature.price - fish.price} more in the same ${signature.duration} minutes.` },
      { title: 'A second person', photo: photos.night, text: `For a shared Quick Shot, add $${quick.extraPersonPrice} to the $${quick.price} base price. The Couple / Proposal price already includes two people.` },
    ],
    plans: ['quick','portrait','fisheye','signature','couple'],
    questions: [
      { question: 'What comes with every session?', answer: `Every plan includes posing guidance, original JPEGs and a private gallery. You’ll receive your edited photos ${DELIVERY}.` },
      { question: 'Is the photo count per person?', answer: 'The number of edited photos is for the session. Adding a person changes the group size, without doubling the number of edits.' },
      { question: 'When do I see the final total?', answer: 'Choose your plan, location, time, group size and any optional extras in the booking form. Review your total before you pay.' },
    ],
    related: ['solo','couple'],
  },
  {
    id: 'proposal', label: 'Surprise proposals', title: 'How to plan a surprise proposal in Tokyo',
    description: 'Plan a Tokyo proposal with your photographer. Use a sample message to arrange a discreet meeting point, a cue and a backup spot before the surprise.',
    intro: 'Share your date and a safe way to reply. We’ll plan a discreet meeting point with you.',
    frames: [photos.hug, photos.pair, photos.glance],
    section: 'What to agree on beforehand',
    examples: [
      { title: 'An easy place to pause', photo: photos.glance, text: 'Choose a spot where you can stand together without blocking people. If you love the crossing, consider a nearby sidewalk with the billboards in view. Share a map pin and a photo of the approach.' },
      { title: 'A cue and a backup', photo: photos.blue, text: 'Ask your photographer to confirm how they’ll recognize you and what signal to watch for. Agree on a second spot and a way to reach each other if the first one gets crowded.' },
      { title: 'The minutes afterward', photo: photos.pair, text: 'Leave time for the reaction before turning toward the camera. Decide together if you’d like a close photo of the ring, a portrait of the two of you or a wider view of the street.' },
    ],
    plans: ['couple'],
    questions: [
      { question: 'Which plan should I book for a surprise proposal?', answer: `Choose the $${couple.price} USD Couple / Proposal Session for two. It includes ${couple.duration} minutes with portrait and fish-eye lenses, ${couple.photoCount.toLowerCase()} and advance planning for the meeting point.` },
      { question: 'Can I request a private venue or rooftop?', answer: 'Contact us before reserving tickets. The regular session covers street photography in Shibuya or Shinjuku. A venue may require separate permission for a professional shoot.' },
      { question: 'How soon will we receive our engagement photos?', answer: `We deliver the edited photos in a private gallery ${DELIVERY}. Plan your announcement around that delivery window.` },
    ],
    related: ['couple','locations'],
  },
  {
    id: 'locations', label: 'Shibuya vs. Shinjuku', title: 'Shibuya or Shinjuku for photos?',
    description: 'Compare Shibuya Crossing with Shinjuku at night. See which Tokyo photoshoot location fits your preferred light, lens and comfort with crowds.',
    intro: 'Shibuya gives you wide skyline views. Shinjuku suits close neon portraits. Neither costs extra.',
    frames: [photos.daylight, photos.neon, photos.solo, photos.walk],
    section: 'Choose your backdrop',
    examples: [
      { title: 'Shibuya Crossing', location: 'shibuya', photo: photos.sunglasses, text: 'Pick Shibuya if you want someone to recognize Tokyo at a glance. A low angle takes in the billboards above the crowd. Try daylight for blue sky or stay until the screens light up.' },
      { title: 'Shinjuku at night', location: 'shinjuku', photo: photos.red, text: 'Pick Shinjuku if you want a tighter frame. A single red sign can fill the background. Move a short distance to a vending machine for a softer, cooler portrait.' },
    ],
    plans: ['quick','signature'],
    questions: [
      { question: 'Which neighborhood works better if I’m camera-shy?', answer: 'Both can be busy. If the crossing feels intimidating, start with a close portrait on a side street in Shinjuku. For the Shibuya skyline, try a spot at the edge of the crossing first.' },
      { question: 'Can I visit both areas in one session?', answer: 'The online form lets you pick one location per booking. For a short session, stay in one neighborhood so the time goes toward photos. Contact us before booking if you want both.' },
      { question: 'Which location should we choose for a couple photoshoot?', answer: 'For a playful wide shot with both of you leaning toward the camera, try Shibuya. For a quieter-looking frame with your faces close together, try Shinjuku under a single sign.' },
    ],
    related: ['night','prices'],
  },
  {
    id: 'poses', label: 'Posing ideas', title: 'How to pose for a Tokyo photoshoot',
    description: 'Try six poses for street portraits in Tokyo. See where to put your hands, how to look away naturally and how to use a fish-eye lens alone or together.',
    intro: 'Start with one small movement. Turn toward a sign, brush your hair back or reach toward the lens.',
    frames: [photos.hands, photos.booth, photos.glance],
    section: 'Six poses to try',
    examples: [
      { title: 'Follow your gaze', photo: photos.pink, text: 'Choose a sign just above eye level. Turn your eyes first, then let your chin follow a little. Keep your shoulders facing the camera.' },
      { title: 'Lift one elbow', photo: photos.hair, text: 'Brush your hair back or adjust your collar. Leave space between your elbow and your face so the camera can still see your jawline.' },
      { title: 'Use the street', photo: photos.vending, text: 'Stand sideways to a vending machine and reach toward a button. Pause with your hand just short of the display so the light catches your profile.' },
      { title: 'Frame your face', photo: photos.hands, text: 'Stretch both hands toward the fish-eye lens. Spread your fingers and leave a window between your palms for your eyes.' },
      { title: 'Shift your weight', photo: photos.sunglasses, text: 'Bend the knee nearest the camera, rest one hand on it and angle the opposite shoulder back. Keep your chin up for a low shot.' },
      { title: 'Share a glance', photo: photos.glance, text: 'Face your partner with one shoulder toward the camera. Take a breath together and look at each other just as you breathe out.' },
    ],
    plans: ['portrait','fisheye'],
    questions: [
      { question: 'What if I freeze when the camera comes out?', answer: 'Ask to start with a walk. Pick a destination a few steps away and move toward it at half your usual speed. Your photographer can tell you when to glance back.' },
      { question: 'Which poses work best with a fish-eye lens?', answer: 'Try bringing a hand or knee forward. Whatever is closest looks largest, so keep your face near the center for a more natural expression.' },
    ],
    related: ['solo','outfits'],
  },
  {
    id: 'outfits', label: 'What to wear', title: 'What to wear for a Tokyo photoshoot',
    description: 'Choose an outfit for daylight in Shibuya or neon in Shinjuku. See examples of layers, colors for couples and shoes for a walking photoshoot.',
    intro: 'Choose a solid color, a layer you can take off and shoes you can walk in. Try denim for neon portraits.',
    frames: [photos.jacket, photos.solo, photos.blue, photos.red],
    section: 'Dress for the light',
    examples: [
      { title: 'Daylight at the crossing', photo: photos.blue, text: 'Pick one color you’d like to stand out against the sky. For two people, repeat it in a small detail like a jacket stripe or sunglasses so the outfits feel connected.' },
      { title: 'Bright signs at night', photo: photos.red, text: 'Navy, charcoal or dark denim gives red and pink light a clear outline. An all-white top can lose detail under a bright sign. Try a darker layer over it.' },
      { title: 'A second look on the walk', photo: photos.solo, text: 'Bring a light jacket you can wear open, zip up or drape over one shoulder. Try it sitting and standing before you leave so you know how it moves.' },
    ],
    plans: ['quick','portrait'],
    questions: [
      { question: 'Which shoes work for street photos?', answer: 'Wear a pair you can walk in and bend your knees in comfortably. Wide fish-eye shots often include your feet, so check the whole outfit in a mirror.' },
      { question: 'Should we wear matching outfits as a couple?', answer: 'Try sharing one color in different amounts. For example, pair a blue jacket with a small blue detail on the other person. Different textures help you stand out from each other.' },
      { question: 'Can I change clothes during the session?', answer: 'Plan for a walking route without a dedicated changing room. A removable layer is the simplest option. Ask before booking if you need a full outfit change.' },
    ],
    related: ['poses','night'],
  },
];

export function guideById(id: GuideId) {
  return guides.find(guide => guide.id === id)!;
}
