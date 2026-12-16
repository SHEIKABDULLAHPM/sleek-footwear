/**
 * -----------------------------------------------------------------------------
 * SLEEK — editable store configuration
 * -----------------------------------------------------------------------------
 * Every value in this file is demonstration content. Replace the placeholders
 * below with the store's verified address, phone number, opening hours, map
 * link and WhatsApp business number before the site goes live.
 */
export const STORE = {
  brand: 'SLEEK',
  descriptor: 'Footwear & Luggage',
  branch: 'Nagercoil Branch',
  city: 'Nagercoil',
  region: 'Tamil Nadu',
  /** Placeholder — replace with the verified showroom address. */
  address: {
    line1: 'Showroom address to be confirmed',
    line2: 'Nagercoil, Tamil Nadu',
    note: 'Placeholder — client to verify',
  },
  /** Placeholder — replace with the verified store contact number. */
  phone: {
    display: '+91 00000 00000',
    href: 'tel:+910000000000',
    note: 'Placeholder — client to verify',
  },
  /** Placeholder — replace with verified opening hours. */
  hours: [
    { days: 'Monday – Saturday', time: 'Opening hours to be confirmed' },
    { days: 'Sunday', time: 'Opening hours to be confirmed' },
  ],
  hoursNote: 'Placeholder — client to verify',
  /**
   * WhatsApp Business number in international format, digits only.
   * This is intentionally a clearly identifiable placeholder.
   */
  whatsapp: {
    number: '919000000000',
    display: '+91 90000 00000',
    note: 'Demonstration number — replace before launch',
  },
  /** Google Maps search link — a safe placeholder that does not assert an address. */
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=SLEEK%20Footwear%20%26%20Luggage%20Nagercoil',
  /** Replace with the final Google Maps place link once the location is verified. */
  mapsNote: 'Map preview — location to be confirmed',
  email: {
    display: 'hello@sleek-demo.example',
    note: 'Placeholder — client to verify',
  },
  established: 'Nagercoil',
} as const;

export const DEMO_DISCLAIMER =
  'Frontend demonstration with sample products, prices and content. Not a live store, offer or inventory feed.';

export const WHATSAPP_DISCLAIMER =
  'Opens WhatsApp with a prefilled message. No message is sent automatically and no customer data is stored by this website.';

export const PROMO = {
  code: 'SLEEK20',
  headline: 'The Season Edit',
  offer: '20% off',
  note: 'Sample offer only — not a live promotion. No discount is applied at checkout because this demo has no checkout.',
} as const;

export const ENQUIRY_SUBJECT = 'SLEEK Nagercoil — product enquiry';

/**
 * Rotating announcement-bar messages (spec §2.1). Editable demo copy —
 * no fabricated discounts. Each message carries an optional CTA.
 */
export interface AnnouncementMessage {
  id: string;
  text: string;
  ctaLabel?: string;
  ctaTo?: string;
}

export const ANNOUNCEMENT_MESSAGES: AnnouncementMessage[] = [
  { id: 'ann-new', text: 'Explore the latest arrivals at SLEEK', ctaLabel: 'New arrivals', ctaTo: '/new-arrivals' },
  { id: 'ann-occasion', text: 'Discover footwear for every occasion', ctaLabel: 'Find your style', ctaTo: '/#find-your-style' },
  { id: 'ann-brands', text: 'Explore our featured brands and collections', ctaLabel: 'Browse brands', ctaTo: '/collections/brands' },
  { id: 'ann-visit', text: 'Visit our Nagercoil showroom', ctaLabel: 'Plan your visit', ctaTo: '/store' },
];
