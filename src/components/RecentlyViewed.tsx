import { History } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { readRecentlyViewed } from '../lib/shop';
import { ProductCard } from './ProductCard';

interface RecentlyViewedProps {
  /** Exclude the product currently being viewed (PDP usage). */
  excludeSlug?: string;
  compact?: boolean;
}

/**
 * Recently viewed products from localStorage (browser-only demo history).
 * Shows an explanatory empty state when nothing has been viewed yet.
 */
export function RecentlyViewed({ excludeSlug, compact = false }: RecentlyViewedProps) {
  const { products } = useStore();
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    setSlugs(readRecentlyViewed());
  }, [excludeSlug]);

  const viewed = slugs
    .filter((slug) => slug !== excludeSlug)
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product))
    .slice(0, compact ? 4 : 8);

  if (viewed.length === 0) {
    if (compact) return null;
    return (
      <div className="recent-empty" role="status">
        <History size={28} strokeWidth={1.5} style={{ margin: '0 auto', color: 'var(--accent)' }} aria-hidden="true" />
        <h3>Nothing viewed yet</h3>
        <p>
          Products you explore will appear here for quick revisiting — stored only in this
          browser, never sent anywhere.
        </p>
        <Link className="btn btn--dark btn--sm" to="/collections" style={{ marginTop: 18 }}>
          Explore collections
        </Link>
      </div>
    );
  }

  return (
    <div className="product-grid" aria-label="Recently viewed products">
      {viewed.map((product) => (
        <ProductCard key={product.id} product={product} compact={compact} />
      ))}
    </div>
  );
}
