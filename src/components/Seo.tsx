import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { STORE } from '../config/store';

const SITE_NAME = `${STORE.brand} ${STORE.descriptor} — ${STORE.branch}`;
const DEFAULT_DESCRIPTION =
  'A premium frontend showcase of footwear, bags and luggage for the SLEEK Nagercoil branch. Demonstration catalogue with sample products.';

interface SeoProps {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'product';
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Per-route title/description/Open Graph/canonical management for the SPA,
 * plus a verified-fields-only LocalBusiness JSON-LD (no invented address,
 * hours, phone or ratings).
 */
export function Seo({ title, description, image, type = 'website' }: SeoProps) {
  const location = useLocation();

  useEffect(() => {
    const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    const desc = description ?? DEFAULT_DESCRIPTION;
    const url = `${window.location.origin}${location.pathname}`;
    const img = image ? `${window.location.origin}${image}` : `${window.location.origin}/images/hero-shoe.webp`;

    document.title = fullTitle;
    upsertMeta('name', 'description', desc);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', img);
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', desc);
    upsertMeta('name', 'twitter:image', img);
    upsertCanonical(url);

    let script = document.getElementById('sleek-localbusiness-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'sleek-localbusiness-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      url: window.location.origin,
      image: `${window.location.origin}/images/hero-shoe.webp`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: STORE.city,
        addressRegion: STORE.region,
        addressCountry: 'IN',
      },
      areaServed: `${STORE.city}, ${STORE.region}`,
      department: [
        { '@type': 'Store', name: `${STORE.brand} Footwear` },
        { '@type': 'Store', name: `${STORE.brand} Bags & Luggage` },
      ],
    });
  }, [title, description, image, type, location.pathname]);

  return null;
}
