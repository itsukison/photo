interface MobileHeroLayer {
  src: string;
  alt: string;
  className: string;
}

export const MOBILE_HERO_LAYERS: MobileHeroLayer[] = [
  {
    src: '/crossingjeans1.JPG',
    alt: 'Streetwear portrait at Shibuya Crossing during a Tokyo photoshoot',
    className: 'left-1 top-10 w-[42vw] aspect-[3/4] rotate-[-7deg]',
  },
  {
    src: '/redneonfriendship1.jpg',
    alt: 'Friends portrait under Shinjuku neon at night',
    className: 'left-[28vw] top-4 w-[42vw] aspect-[3/4] rotate-[4deg]',
  },
  {
    src: '/coupleproposal.jpg',
    alt: 'Couple portrait beneath neon lights during a cinematic Tokyo photoshoot',
    className: 'right-1 top-12 w-[38vw] aspect-[3/4] rotate-[9deg]',
  },
];
