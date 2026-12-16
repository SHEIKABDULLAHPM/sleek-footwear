import type { Category, CategoryGroup, CategorySlug } from '../data/categories';
import type { Product } from '../data/products';
import { STORE } from '../config/store';

export type SortKey = 'featured' | 'new' | 'price-asc' | 'price-desc' | 'name';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured first' },
  { value: 'new', label: 'New arrivals first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
];

export const formatINR = (value: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);

export const normalise = (value: string): string =>
  value.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export const slugify = (value: string): string =>
  normalise(value).replace(/\s+/g, '-').slice(0, 64) || 'item';

export interface FilterState {
  query: string;
  category: string;
  group: CategoryGroup | 'all';
  brand: string;
  gender: string;
  colour: string;
  size: string;
  occasion: string;
  material: string;
  style: string;
  priceMax: number | null;
  sort: SortKey;
}

export const defaultFilters: FilterState = {
  query: '',
  category: 'all',
  group: 'all',
  brand: 'all',
  gender: 'all',
  colour: 'all',
  size: 'all',
  occasion: 'all',
  material: 'all',
  style: 'all',
  priceMax: null,
  sort: 'featured',
};

export function filterProducts(
  products: Product[],
  categories: Category[],
  filters: FilterState,
): Product[] {
  const tokens = normalise(filters.query).split(' ').filter(Boolean);
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

  let result = products.filter((product) => {
    if (filters.category !== 'all') {
      if (!product.categories.includes(filters.category)) return false;
    } else if (filters.group !== 'all') {
      const inGroup = product.categories.some(
        (slug) => categoryBySlug.get(slug)?.group === filters.group,
      );
      if (!inGroup) return false;
    }
    if (filters.brand !== 'all' && product.brand !== filters.brand) return false;
    if (filters.gender !== 'all') {
      const genders = product.gender ?? (product.categories.includes('men') ? ['men'] : product.categories.includes('women') ? ['women'] : product.categories.includes('kids') ? ['kids'] : ['unisex']);
      if (!genders.includes(filters.gender as never) && !genders.includes('unisex')) return false;
    }
    if (filters.colour !== 'all') {
      const hay = normalise([product.colour, ...(product.variants ?? []).map((v) => v.name)].join(' '));
      if (!hay.includes(normalise(filters.colour))) return false;
    }
    if (filters.size !== 'all') {
      const sizes = product.availableSizes && product.availableSizes.length > 0 ? product.availableSizes : parseSizeChips(product.sizes);
      if (!sizes.some((s) => normalise(s) === normalise(filters.size))) return false;
    }
    if (filters.occasion !== 'all' && !(product.occasion ?? []).includes(filters.occasion)) return false;
    if (filters.material !== 'all' && normalise(product.material).indexOf(normalise(filters.material)) === -1) return false;
    if (filters.style !== 'all' && normalise(product.styleTag ?? '') !== normalise(filters.style)) return false;
    if (filters.priceMax !== null && product.price > filters.priceMax) return false;
    if (tokens.length > 0) {
      const categoryNames = product.categories
        .map((slug) => categoryBySlug.get(slug)?.name ?? slug)
        .join(' ');
      const haystack = normalise(
        [
          product.name,
          product.brand,
          product.colour,
          product.description,
          categoryNames,
          product.featured ? 'featured' : '',
          product.newArrival ? 'new arrival' : '',
          (product.gender ?? []).join(' '),
          (product.occasion ?? []).join(' '),
          product.styleTag ?? '',
          (product.variants ?? []).map((v) => v.name).join(' '),
        ].join(' '),
      );
      if (!tokens.every((token) => haystack.includes(token))) return false;
    }
    return true;
  });

  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    featured: (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      Number(b.newArrival) - Number(a.newArrival) ||
      a.name.localeCompare(b.name),
    new: (a, b) =>
      Number(b.newArrival) - Number(a.newArrival) ||
      Number(b.featured) - Number(a.featured) ||
      a.name.localeCompare(b.name),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
  };

  result = [...result].sort(sorters[filters.sort] ?? sorters.featured);
  return result;
}

export function categoryLabel(product: Product, categories: Category[]): string {
  const names = product.categories
    .map((slug) => categories.find((category) => category.slug === slug)?.name)
    .filter(Boolean);
  return names.slice(0, 2).join(' · ') || 'Collection';
}

export function primaryCategory(product: Product, categories: Category[]): Category | undefined {
  return categories.find((category) => category.slug === product.categories[0]);
}

/** Build a wa.me link with an encoded, prefilled message — frontend only. */
export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function productEnquiryUrl(product: Product, categories: Category[]): string {
  const category = categoryLabel(product, categories);
  const priceLine = `Demo price: ${formatINR(product.price)}`;
  const productPath = `/products/${product.slug}`;
  const productUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${productPath}` : productPath;
  const lines = [
    'Hello SLEEK Nagercoil!',
    '',
    "I'd like to enquire about this product from your website demo:",
    `• Product: ${product.name}`,
    `• Demo brand: ${product.brand}`,
    `• Category: ${category}`,
    `• ${priceLine}`,
    `• Demo colour: ${product.colour}`,
    `• Reference: ${product.id}`,
    `• Product page: ${productUrl}`,
    '',
    'Please share availability and details. (Sent from the SLEEK frontend demo.)',
  ];
  return buildWhatsAppUrl(lines.join('\n'));
}

export function generalEnquiryUrl(note?: string): string {
  const lines = [
    'Hello SLEEK Nagercoil!',
    '',
    note ?? "I'd like to know more about the footwear, bags and luggage collection.",
    '',
    'Sent from the SLEEK website demo.',
  ];
  return buildWhatsAppUrl(lines.join('\n'));
}

export function lineEnquiryUrl(productName: string, productCategory: string): string {
  return buildWhatsAppUrl(
    [
      'Hello SLEEK Nagercoil!',
      '',
      `I'm interested in the ${productName} (${productCategory}) from your demo catalogue.`,
      'Could you share more details?',
      '',
      'Sent from the SLEEK website demo.',
    ].join('\n'),
  );
}

export function isCategorySlug(value: string, categories: Category[]): value is CategorySlug {
  return categories.some((category) => category.slug === value);
}

/** All images for a product: variant galleries flattened (legacy products fall back to images[]). */
export function productGallery(product: Product, variantIndex?: number): string[] {
  if (product.variants && product.variants.length > 0) {
    const variant = product.variants[variantIndex ?? 0] ?? product.variants[0];
    return variant.images.length > 0 ? variant.images : product.images;
  }
  return product.images;
}

/** Parse a free-text demo size label into selectable chips (footwear ranges expand). */
export function parseSizeChips(sizes: string): string[] {
  const range = sizes.match(/UK\s*(\d+)\s*[–-]\s*(\d+)/i);
  if (range) {
    const lo = Number(range[1]); const hi = Number(range[2]);
    if (hi >= lo && hi - lo <= 14) return Array.from({ length: hi - lo + 1 }, (_, i) => `UK ${lo + i}`);
  }
  const single = sizes.match(/UK\s*\d+[^,;]*/i);
  if (single) return [single[0].trim().replace(/\s+/g, ' ')];
  const cleaned = sizes.replace(/^Demo (sizes?|capacity|dimensions?):\s*/i, '').trim();
  return cleaned ? [cleaned] : [];
}

/** WhatsApp enquiry including selected colour variant + size when provided. */
export function productEnquiryWithVariant(
  product: Product,
  categories: Category[],
  opts: { variantName?: string; size?: string | null },
): string {
  const category = categoryLabel(product, categories);
  const lines = [
    'Hi, I am interested in this product displayed on the SLEEK website.',
    '',
    `Brand: ${product.brand}`,
    `Product: ${product.name}`,
    `Product Code: ${product.id}`,
    `Category: ${category}`,
    `Demo Price: ${formatINR(product.price)}`,
  ];
  if (opts.variantName) lines.push(`Colour: ${opts.variantName}`);
  if (opts.size) lines.push(`Size: ${opts.size}`);
  lines.push(
    `Product page: ${typeof window !== 'undefined' ? `${window.location.origin}/products/${product.slug}` : `/products/${product.slug}`}`,
    '',
    'Could you please share more details about this product and its availability at the Nagercoil branch?',
    '(Sent from the SLEEK frontend demo.)',
  );
  return buildWhatsAppUrl(lines.join('\n'));
}

const RECENT_KEY = 'sleek-recently-viewed-v1';
const RECENT_MAX = 8;

export function readRecentlyViewed(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(slug: string): string[] {
  try {
    const current = readRecentlyViewed().filter((item) => item !== slug);
    const next = [slug, ...current].slice(0, RECENT_MAX);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearRecentlyViewed(): void {
  try {
    window.localStorage.removeItem(RECENT_KEY);
  } catch {
    // ignore
  }
}
