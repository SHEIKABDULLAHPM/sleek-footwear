export interface Promotion {
  id: string;
  title: string;
  kicker: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  image: string;
  badge?: string;
  visible: boolean;
}

/**
 * Promotional banners are editable DEMONSTRATION content.
 * Percentages/codes are placeholders until the client confirms a live offer.
 */
export const demoPromotions: Promotion[] = [
  {
    id: 'promo-season-edit',
    title: 'The Season Edit',
    kicker: 'Limited demo campaign',
    description:
      'A campaign-style moment for the season edit. Offer copy, code and pricing below are editable samples — clearly marked until the client confirms a live promotion.',
    ctaLabel: 'Explore the edit',
    ctaTo: '/collections',
    image: '/images/offer-sneaker.webp',
    badge: '20% off — sample',
    visible: true,
  },
  {
    id: 'promo-new-arrivals',
    title: 'New arrivals, freshly shelved',
    kicker: 'Just landed',
    description:
      'The newest demo styles across footwear and bags. Tap any pair for its full story and a WhatsApp enquiry link.',
    ctaLabel: 'See new arrivals',
    ctaTo: '/new-arrivals',
    image: '/images/cat-sports.webp',
    visible: true,
  },
  {
    id: 'promo-bags-journey',
    title: 'Pack light, go far',
    kicker: 'Bags & luggage',
    description:
      'Backpacks, handbags, travel bags and luggage in quiet colours — ready for the next trip out of Nagercoil.',
    ctaLabel: 'Explore bags & luggage',
    ctaTo: '/collections/bags-luggage',
    image: '/images/cat-luggage.webp',
    visible: true,
  },
];
