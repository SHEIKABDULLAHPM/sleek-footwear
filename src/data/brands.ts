export interface Brand {
  id: string;
  name: string;
  slug: string;
  /** Path under /images/brands/ — typographic demo artwork (see note below). */
  logo: string;
  wordmark: string;
  description: string;
  note: string;
  banner: string;
  accent: string;
  isAvailable: boolean;
  isCollaborating: boolean;
  featured: boolean;
}

/**
 * Central demonstration brand dataset.
 *
 * Classification (spec §5): `isAvailable` = products stocked/available through
 * the SLEEK Nagercoil showroom in this demo. `isCollaborating` would mean a
 * verified official partnership — FALSE for every brand here until the client
 * confirms otherwise. Never display collaboration claims as facts.
 *
 * Logos: typographic demo wordmarks rendered as SVG in public/images/brands/.
 *sReplace with official, licensed brand assets when supplied by the client.
 * They are intentionally clean monochrome wordmarks (not traced official logos).
 */
export const demoBrands: Brand[] = [
  {
    id: 'brand-nike', name: 'Nike', slug: 'nike',
    logo: '/images/brands/nike.svg', wordmark: 'NIKE',
    description: 'Performance running, training and court icons from the world\u2019s most recognised sportswear house.',
    note: 'Running · Training · Court',
    banner: '/images/cat-sports.webp', accent: '#11120f',
    isAvailable: true, isCollaborating: false, featured: true,
  },
  {
    id: 'brand-puma', name: 'PUMA', slug: 'puma',
    logo: '/images/brands/puma.svg', wordmark: 'PUMA',
    description: 'Fast, bold sportstyle — from street-ready sneakers to track-tuned trainers.',
    note: 'Sportstyle · Sneakers',
    banner: '/images/cat-casual.webp', accent: '#17456b',
    isAvailable: true, isCollaborating: false, featured: true,
  },
  {
    id: 'brand-crocs', name: 'Crocs', slug: 'crocs',
    logo: '/images/brands/crocs.svg', wordmark: 'crocs™',
    description: 'Lightweight, easy-on comfort clogs and slides for warm-weather days.',
    note: 'Clogs · Slides · Comfort',
    banner: '/images/cat-sandals.webp', accent: '#0f7a5c',
    isAvailable: true, isCollaborating: false, featured: false,
  },
  {
    id: 'brand-adidas', name: 'Adidas', slug: 'adidas',
    logo: '/images/brands/adidas.svg', wordmark: 'adidas',
    description: 'Three-stripe heritage, court classics and everyday runners built for motion.',
    note: 'Court · Running · Classics',
    banner: '/images/cat-men.webp', accent: '#11120f',
    isAvailable: true, isCollaborating: false, featured: true,
  },
  {
    id: 'brand-reebok', name: 'Reebok', slug: 'reebok',
    logo: '/images/brands/reebok.svg', wordmark: 'Reebok',
    description: 'Heritage training and retro-court silhouettes with a fitness-first edge.',
    note: 'Training · Retro court',
    banner: '/images/cat-sports.webp', accent: '#7a1f1f',
    isAvailable: true, isCollaborating: false, featured: false,
  },
  {
    id: 'brand-skechers', name: 'Skechers', slug: 'skechers',
    logo: '/images/brands/skechers.svg', wordmark: 'SKECHERS',
    description: 'Cushioned everyday walking shoes and relaxed lifestyle sneakers for all-day comfort.',
    note: 'Walking · Everyday comfort',
    banner: '/images/cat-casual.webp', accent: '#1d4e89',
    isAvailable: true, isCollaborating: false, featured: true,
  },
  {
    id: 'brand-new-balance', name: 'New Balance', slug: 'new-balance',
    logo: '/images/brands/new-balance.svg', wordmark: 'new balance',
    description: 'Supportive runners and understated grey classics loved for fit and comfort.',
    note: 'Running · Classics',
    banner: '/images/cat-men.webp', accent: '#5a3d2b',
    isAvailable: true, isCollaborating: false, featured: false,
  },
  {
    id: 'brand-asics', name: 'ASICS', slug: 'asics',
    logo: '/images/brands/asics.svg', wordmark: 'ASICS',
    description: 'Japanese-engineered running shoes focused on cushioning, stability and stride.',
    note: 'Running · Stability',
    banner: '/images/cat-sports.webp', accent: '#0b2a5b',
    isAvailable: true, isCollaborating: false, featured: false,
  },
  {
    id: 'brand-fila', name: 'FILA', slug: 'fila',
    logo: '/images/brands/fila.svg', wordmark: 'FILA',
    description: 'Bold Italian sport heritage reworked into chunky, statement sneakers.',
    note: 'Statement sneakers',
    banner: '/images/edit-everyday.webp', accent: '#b3202c',
    isAvailable: true, isCollaborating: false, featured: false,
  },
  {
    id: 'brand-converse', name: 'Converse', slug: 'converse',
    logo: '/images/brands/converse.svg', wordmark: 'CONVERSE',
    description: 'The original canvas icon — low and high tops that go with everything.',
    note: 'Canvas icons',
    banner: '/images/cat-casual.webp', accent: '#11120f',
    isAvailable: true, isCollaborating: false, featured: true,
  },
  {
    id: 'brand-campus', name: 'Campus', slug: 'campus',
    logo: '/images/brands/campus.svg', wordmark: 'CAMPUS',
    description: 'Accessible everyday sneakers and sports shoes made for Indian streets.',
    note: 'Everyday · Value sports',
    banner: '/images/cat-kids.webp', accent: '#00573f',
    isAvailable: true, isCollaborating: false, featured: false,
  },
  {
    id: 'brand-woodland', name: 'Woodland', slug: 'woodland',
    logo: '/images/brands/woodland.svg', wordmark: 'WOODLAND',
    description: 'Rugged outdoor-inspired boots, sandals and adventure-ready everyday footwear.',
    note: 'Outdoor · Boots · Sandals',
    banner: '/images/cat-sandals.webp', accent: '#4c5b2a',
    isAvailable: true, isCollaborating: false, featured: false,
  },
  {
    id: 'brand-bata', name: 'Bata', slug: 'bata',
    logo: '/images/brands/bata.svg', wordmark: 'Bata',
    description: 'A household name in everyday formal, casual and school footwear for the whole family.',
    note: 'Formal · School · Family',
    banner: '/images/cat-formal.webp', accent: '#a6192e',
    isAvailable: true, isCollaborating: false, featured: false,
  },
];

export const brandBySlug = (slug: string, brands: Brand[] = demoBrands): Brand | undefined =>
  brands.find((brand) => brand.slug === slug);

export const brandByName = (name: string, brands: Brand[] = demoBrands): Brand | undefined =>
  brands.find((brand) => brand.name.toLowerCase() === name.trim().toLowerCase());

export const availableBrands = (brands: Brand[]): Brand[] => brands.filter((brand) => brand.isAvailable);

export const collaboratingBrands = (brands: Brand[]): Brand[] =>
  brands.filter((brand) => brand.isCollaborating);

/**
 * Demo product → brand mapping (only where the silhouette fits the brand).
 * Bags/luggage keep their house labels in the catalogue data; those labels
 * are not part of this footwear-brand directory.
 */
export const productBrandMap: Record<string, string> = {
  'meridian-court-low': 'Nike',
  'aero-knit-runner': 'Nike',
  'solstice-runner': 'ASICS',
  'ivory-court-mid': 'New Balance',
  'terra-loafer': 'Bata',
  'onyx-derby': 'Bata',
  'sienna-oxford': 'Bata',
  'coach-slip-on': 'Bata',
  'milano-pointed-pump': 'Bata',
  'andaman-sandal': 'Crocs',
  'dune-slide': 'Woodland',
  'bloom-kids-sneaker': 'Campus',
  'trail-kids-runner': 'Campus',
  'studio-cross-trainer': 'Reebok',
  'coast-canvas-sneaker': 'Converse',
  'street-utility-sneaker': 'PUMA',
  'orbit-runner': 'adidas',
};
