import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUpRight, Heart, ShoppingBag } from 'lucide-react';
import { useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/products';
import { categoryLabel, formatINR } from '../lib/shop';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  eager?: boolean;
}

/**
 * Catalogue card with hover imagery, subtle 3D tilt and quick-view trigger.
 * Every price is sample data and is labelled as such.
 */
export function ProductCard({ product, compact = false, eager = false }: ProductCardProps) {
  const { categories, openQuickView, addToCart, toggleWishlist, isWishlisted } = useStore();
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawX, { stiffness: 160, damping: 18, mass: 0.4 });
  const rotateY = useSpring(rawY, { stiffness: 160, damping: 18, mass: 0.4 });
  const [activeVariant, setActiveVariant] = useState(0);
  const variants = product.variants ?? [];
  const activeSwatch = variants[activeVariant];
  const category = categoryLabel(product, categories);
  const mainImage = activeSwatch?.images[0] ?? product.images[0];
  const alternate = activeSwatch?.images[1] ?? product.images[1] ?? product.images[0];
  const wishlisted = isWishlisted(product.id);
  const discountPct = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (reduce || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rawY.set(px * 7);
    rawX.set(-py * 5);
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.article
      className={`product-card${compact ? ' product-card--compact' : ''}`}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        className="product-card__media"
        onClick={() => openQuickView(product.slug)}
        aria-label={`View details for ${product.name}`}
      >
        <img
          className="product-card__img product-card__img--main"
          src={mainImage}
          alt={`${product.name}${activeSwatch ? ` in ${activeSwatch.name}` : ''}`}
          width={800}
          height={1000}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        <img
          className="product-card__img product-card__img--alt"
          src={alternate}
          alt=""
          width={800}
          height={1000}
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
        {(product.newArrival || product.featured) && (
          <span className="product-card__badges">
            {product.newArrival && <span className="badge badge--accent">New arrival</span>}
            {product.featured && <span className="badge badge--dark">Featured</span>}
            {discountPct > 0 && <span className="badge">−{discountPct}%</span>}
          </span>
        )}
        <button
          type="button"
          className={`product-card__wish${wishlisted ? ' is-active' : ''}`}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <Heart size={15} strokeWidth={1.7} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
        <span className="product-card__quick">
          Quick view <ArrowUpRight size={13} strokeWidth={1.7} />
        </span>
      </button>

      <div className="product-card__info">
        <p className="product-card__meta">
          <span>{product.brand}</span>
          <span>{category}</span>
        </p>
        <h3 className="product-card__name">
          <button type="button" onClick={() => openQuickView(product.slug)}>
            {product.name}
          </button>
        </h3>
        <div className="product-card__price-row">
          <span className="product-card__price">{formatINR(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="product-card__was">{formatINR(product.compareAtPrice)}</span>
          )}
        </div>
        {variants.length > 0 && (
          <div className="card-swatches" role="radiogroup" aria-label={`${product.name} colours`}>
            {variants.map((variant, index) => (
              <button
                key={variant.name}
                type="button"
                role="radio"
                aria-checked={index === activeVariant}
                aria-label={`${variant.name}`}
                title={variant.name}
                className={`card-swatch${index === activeVariant ? ' is-active' : ''}`}
                style={{ background: variant.swatch }}
                onClick={() => setActiveVariant(index)}
              />
            ))}
            <span className="card-swatch-name" aria-live="polite">{activeSwatch?.name}</span>
          </div>
        )}
        <div className="product-card__actions">
          <Link
            className="card-action"
            to={`/products/${product.slug}`}
            aria-label={`View full details for ${product.name}`}
          >
            View details <ArrowUpRight size={13} strokeWidth={1.7} />
          </Link>
          <button
            type="button"
            className="card-action card-action--bag"
            onClick={() =>
              addToCart(product, {
                colour: activeSwatch?.name ?? product.colour,
                image: mainImage,
              })
            }
            aria-label={`Add ${product.name} to bag`}
          >
            <ShoppingBag size={14} strokeWidth={1.7} />
            Add to bag
          </button>
        </div>
      </div>
    </motion.article>
  );
}
