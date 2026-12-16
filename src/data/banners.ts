export interface HeroBanner {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  accentWord: string;
  lead: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel: string;
  secondaryTo: string;
}

/**
 * Homepage hero slideshow banners — editorial demo content.
 * Images are demonstration assets; swap for verified campaign imagery at launch.
 */
export const heroBanners: HeroBanner[] = [
  {
    id: 'banner-every-step',
    image: '/images/hero-shoe.webp',
    alt: 'Editorial footwear still life — demonstration banner imagery',
    eyebrow: 'SLEEK Footwear & Luggage — Nagercoil Branch',
    title: 'Every step.',
    accentWord: 'Your style.',
    lead: 'A considered collection of footwear, bags and luggage — presented as a premium showcase for the Nagercoil showroom. Every pair here is a story waiting for its walker.',
    primaryLabel: 'Explore collections',
    primaryTo: '/collections',
    secondaryLabel: 'Discover SLEEK',
    secondaryTo: '/about',
  },
  {
    id: 'banner-season-edit',
    image: '/images/offer-sneaker.webp',
    alt: 'Season edit sneaker campaign image — demonstration banner imagery',
    eyebrow: 'The Season Edit — sample campaign',
    title: 'New season,',
    accentWord: 'new stride.',
    lead: 'Fresh silhouettes across court, canvas and knit — the demo season edit, with sample pricing and WhatsApp enquiry on every style.',
    primaryLabel: 'Shop the edit',
    primaryTo: '/offers',
    secondaryLabel: 'New arrivals',
    secondaryTo: '/new-arrivals',
  },
  {
    id: 'banner-everyday',
    image: '/images/story-main.webp',
    alt: 'Everyday footwear wall — demonstration banner imagery',
    eyebrow: 'Find your everyday style',
    title: 'From meetings',
    accentWord: 'to midnight.',
    lead: 'Casual, formal, sports and lifestyle — four registers, one wardrobe. Filter the demo catalogue by category, brand and price.',
    primaryLabel: 'Browse casual',
    primaryTo: '/collections/casual',
    secondaryLabel: 'Formal edit',
    secondaryTo: '/collections/formal',
  },
  {
    id: 'banner-beyond',
    image: '/images/cat-luggage.webp',
    alt: 'Bags and luggage collection — demonstration banner imagery',
    eyebrow: 'Beyond footwear',
    title: 'Carry it',
    accentWord: 'beautifully.',
    lead: 'Backpacks for the commute, handbags for the finish, luggage for the journey — the bags & luggage edit shares the same catalogue flow.',
    primaryLabel: 'Bags & luggage',
    primaryTo: '/collections/bags-luggage',
    secondaryLabel: 'Visit the store',
    secondaryTo: '/store',
  },
];
