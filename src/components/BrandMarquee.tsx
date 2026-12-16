import { Link } from 'react-router-dom';
import type { Brand } from '../data/brands';

interface BrandMarqueeProps {
  brands: Brand[];
  ariaLabel?: string;
}

/**
 * Genuinely seamless CSS marquee (spec §4):
 * two identical sequences; the track translates by exactly -50% (one
 * sequence width) on a linear infinite loop. Track width is content-driven
 * (flex, max-content) so both halves always measure identically at any
 * viewport — no gaps, no resets, no JS-driven movement.
 * Pauses on hover/focus-within; static + scrollable under reduced motion.
 */
export function BrandMarquee({ brands, ariaLabel = 'Brands available at SLEEK' }: BrandMarqueeProps) {
  if (brands.length === 0) return null;

  const sequence = (hidden: boolean) => (
    <ul className="brand-marquee__seq" aria-hidden={hidden || undefined}>
      {brands.map((brand) => (
        <li key={`${brand.slug}-${hidden ? 'b' : 'a'}`}>
          <Link
            to={`/collections/brands/${brand.slug}`}
            className="brand-marquee__item"
            tabIndex={hidden ? -1 : undefined}
            aria-label={hidden ? undefined : `Explore the ${brand.name} collection at SLEEK Nagercoil`}
          >
            <img
              src={brand.logo}
              alt={hidden ? '' : `${brand.name} logo`}
              width={320}
              height={96}
              loading={hidden ? 'lazy' : 'eager'}
              decoding="async"
              draggable={false}
            />
            <span className="brand-marquee__label">{brand.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="brand-marquee" role="region" aria-label={ariaLabel}>
      <div className="brand-marquee__track">
        {sequence(false)}
        {sequence(true)}
      </div>
    </div>
  );
}
