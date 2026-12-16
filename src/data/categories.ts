export const categorySlugs = [
  'men',
  'women',
  'kids',
  'sports',
  'casual',
  'formal',
  'sandals',
  'backpacks',
  'handbags',
  'travel',
  'luggage',
] as const;

// A string type keeps the demo admin free to add categories at runtime while
// the seed list above documents the categories shipped with the demo.
export type CategorySlug = string;
export type CategoryGroup = 'footwear' | 'bags';

export interface Category {
  slug: CategorySlug;
  name: string;
  group: CategoryGroup;
  short: string;
  description: string;
  image: string;
}

export const categoryGroups: { id: CategoryGroup; label: string; caption: string }[] = [
  { id: 'footwear', label: 'Footwear', caption: 'Seven ways to step out' },
  { id: 'bags', label: 'Bags & Luggage', caption: 'Four ways to carry it all' },
];

export const demoCategories: Category[] = [
  {
    slug: 'men',
    name: "Men's Footwear",
    group: 'footwear',
    short: 'Everyday form, considered.',
    description:
      'Sneakers, loafers and formals with an easy, confident line — for the days that ask for both.',
    image: '/images/cat-men.webp',
  },
  {
    slug: 'women',
    name: "Women's Footwear",
    group: 'footwear',
    short: 'A little more presence.',
    description:
      'Courts, canvas and considered heels. Silhouettes chosen to move with you, not slow you down.',
    image: '/images/cat-women.webp',
  },
  {
    slug: 'kids',
    name: "Kids' Footwear",
    group: 'footwear',
    short: 'Small steps, big stories.',
    description:
      'Bright, easy and ready for the playground. Mini pairs for maximum everyday adventures.',
    image: '/images/cat-kids.webp',
  },
  {
    slug: 'sports',
    name: 'Sports',
    group: 'footwear',
    short: 'Built for the next kilometre.',
    description:
      'Lightweight runners and cross-trainers for early tracks, longer walks and everything in between.',
    image: '/images/cat-sports.webp',
  },
  {
    slug: 'casual',
    name: 'Casual',
    group: 'footwear',
    short: 'Off-duty, on point.',
    description:
      'Low-top icons and easy sneakers that make jeans, chinos and slow weekends feel put together.',
    image: '/images/cat-casual.webp',
  },
  {
    slug: 'formal',
    name: 'Formal',
    group: 'footwear',
    short: 'The quiet confidence.',
    description:
      'Derbies, oxfords and polished slip-ons for boardrooms, celebrations and long days on your feet.',
    image: '/images/cat-formal.webp',
  },
  {
    slug: 'sandals',
    name: 'Sandals & Slippers',
    group: 'footwear',
    short: 'Warm-weather ease.',
    description:
      'Slides, strappy pairs and easy sandals for the Nagercoil sun and unhurried evenings.',
    image: '/images/cat-sandals.webp',
  },
  {
    slug: 'backpacks',
    name: 'Backpacks',
    group: 'bags',
    short: 'Carry the day.',
    description:
      'Clean, practical packs for commutes, campuses and short escapes.',
    image: '/images/cat-backpacks.webp',
  },
  {
    slug: 'handbags',
    name: 'Handbags',
    group: 'bags',
    short: 'The finishing note.',
    description:
      'Totes, mini bags and chain silhouettes that turn a simple outfit into a considered one.',
    image: '/images/cat-handbags.webp',
  },
  {
    slug: 'travel',
    name: 'Travel Bags',
    group: 'bags',
    short: 'Pack light, go far.',
    description:
      'Weekenders and duffels with an easy, relaxed shape — made for the journey and the arrival.',
    image: '/images/cat-travel.webp',
  },
  {
    slug: 'luggage',
    name: 'Luggage',
    group: 'bags',
    short: 'A better way to leave.',
    description:
      'Hard-shell and soft-sided trolleys in quiet colours, ready for the next trip.',
    image: '/images/cat-luggage.webp',
  },
];

export const categoryName = (slug: string): string =>
  demoCategories.find((category) => category.slug === slug)?.name ?? slug;
