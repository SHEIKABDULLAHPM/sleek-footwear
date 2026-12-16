import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatedTitle } from '../components/AnimatedTitle';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { useStore } from '../context/StoreContext';

/**
 * Slug aliases: URLs use bags-luggage for the group landing, while the
 * catalogue filter uses group=bags. Single slugs map 1:1 to categories.
 */
const SLUG_TO_FILTER: Record<string, { category?: string; group?: 'footwear' | 'bags'; label: string }> = {
  men: { category: 'men', label: "Men's Footwear" },
  women: { category: 'women', label: "Women's Footwear" },
  kids: { category: 'kids', label: "Kids' Footwear" },
  sports: { category: 'sports', label: 'Sports Shoes' },
  casual: { category: 'casual', label: 'Casual Shoes' },
  formal: { category: 'formal', label: 'Formal Shoes' },
  sandals: { category: 'sandals', label: 'Sandals & Slippers' },
  backpacks: { category: 'backpacks', label: 'Backpacks' },
  handbags: { category: 'handbags', label: 'Handbags' },
  travel: { category: 'travel', label: 'Travel Bags' },
  luggage: { category: 'luggage', label: 'Luggage' },
  'bags-luggage': { group: 'bags', label: 'Bags & Luggage' },
  footwear: { group: 'footwear', label: 'Footwear' },
};

export function CategoryPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { products, categories } = useStore();
  const mapping = SLUG_TO_FILTER[slug];
  const isBrandsSlug = slug === 'brands';

  const category = useMemo(() => {
    if (!mapping) return undefined;
    if (mapping.category) return categories.find((c) => c.slug === mapping.category);
    return undefined;
  }, [categories, mapping]);

  const groupCategories = useMemo(() => {
    if (!mapping?.group) return [];
    return categories.filter((c) => c.group === mapping.group);
  }, [categories, mapping]);

  const matched = useMemo(() => {
    if (!mapping) return [];
    if (mapping.category) return products.filter((p) => p.categories.includes(mapping.category as string));
    if (mapping.group) {
      const slugs = new Set(categories.filter((c) => c.group === mapping.group).map((c) => c.slug));
      return products.filter((p) => p.categories.some((s) => slugs.has(s)));
    }
    return [];
  }, [products, categories, mapping]);

  if (isBrandsSlug) {
    return (
      <main className="section section--paper" style={{ paddingTop: 'calc(var(--header-h) + 90px)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Brands at SLEEK</p>
          <h1 className="display" style={{ fontSize: 'clamp(42px, 6vw, 84px)', marginTop: 16 }}>
            Redirecting to <em>brands</em>…
          </h1>
          <p style={{ marginTop: 16, color: 'var(--muted)' }}>
            <Link to="/collections/brands" style={{ textDecoration: 'underline' }}>Open the brand directory</Link>
          </p>
        </div>
      </main>
    );
  }

  if (!mapping) {
    return (
      <main className="section section--paper" style={{ paddingTop: 'calc(var(--header-h) + 90px)' }}>
        <Seo title="Collection not found" />
        <div className="container" style={{ textAlign: 'center' }}>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Collections</p>
          <h1 className="display" style={{ fontSize: 'clamp(42px, 6vw, 84px)', marginTop: 16 }}>
            No collection <em>here</em>
          </h1>
          <p style={{ marginTop: 16, color: 'var(--muted)' }}>
            “{slug}” isn't a demo collection. Browse the full catalogue instead.
          </p>
          <div style={{ marginTop: 26 }}>
            <Link className="btn btn--dark" to="/collections">Browse all collections</Link>
          </div>
        </div>
      </main>
    );
  }

  const bannerImage =
    category?.image ??
    groupCategories[0]?.image ??
    '/images/cat-casual.webp';
  const headline = category?.name ?? mapping.label;
  const description =
    category?.description ??
    (mapping.group === 'bags'
      ? 'Backpacks, handbags, travel bags and luggage — one quiet, considered edit for every journey.'
      : 'Seven ways to step out — from everyday courts to polished formals.');
  const catalogueFilter = mapping.category
    ? `?category=${mapping.category}`
    : `?group=${mapping.group}`;

  return (
    <main>
      <Seo
        title={headline}
        description={`${headline} at SLEEK Footwear & Luggage, Nagercoil — demonstration catalogue with sample pricing.`}
        image={bannerImage}
      />
      <section className="page-hero" aria-label={`${headline} collection`}>
        <div className="container">
          <Reveal>
            <Breadcrumbs
              trail={[
                { label: 'Collections', to: '/collections' },
                { label: headline },
              ]}
            />
            <h1 className="page-hero__title">
              {headline.split(' ').map((word, i, arr) =>
                i === arr.length - 1 ? <em key={i}> {word}</em> : ` ${word}`,
              )}
            </h1>
            <p className="page-hero__desc">{description}</p>
            <p className="demo-tag" style={{ marginTop: 18, color: 'var(--muted-on-dark)' }}>
              {matched.length} demo {matched.length === 1 ? 'style' : 'styles'} · Sample prices only
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper" style={{ paddingTop: 0 }} aria-label={`${headline} products`}>
        <div className="container">
          <div style={{ position: 'relative', overflow: 'hidden', margin: '0 0 34px', minHeight: 300 }}>
            <img
              src={bannerImage}
              alt={`${headline} — demonstration banner imagery`}
              width={1600}
              height={700}
              loading="lazy"
              decoding="async"
              style={{ width: '100%', height: 340, objectFit: 'cover', display: 'block' }}
            />
            <span className="badge badge--dark" style={{ position: 'absolute', left: 16, bottom: 16 }}>
              Demo banner imagery
            </span>
          </div>

          <nav className="subcat-rail" aria-label="Subcategories">
            <Link to="/collections" className={slug === '' ? 'is-active' : ''}>All collections</Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/collections/${c.slug}`}
                className={c.slug === mapping.category ? 'is-active' : ''}
                aria-current={c.slug === mapping.category ? 'page' : undefined}
              >
                {c.name}
              </Link>
            ))}
            <Link to="/collections/bags-luggage" className={slug === 'bags-luggage' ? 'is-active' : ''}>
              Bags &amp; Luggage
            </Link>
            <Link to="/collections/brands">
              Brands
            </Link>
          </nav>

          {matched.length === 0 ? (
            <div className="catalogue-empty" style={{ marginTop: 20 }}>
              <h3>Nothing here yet in this demo edit</h3>
              <p>No sample styles are tagged for {headline} right now. Try the full catalogue.</p>
              <Link className="btn btn--dark" to="/collections" style={{ marginTop: 20 }}>
                Browse everything <ArrowRight size={14} strokeWidth={1.8} />
              </Link>
            </div>
          ) : (
            <>
              <div className="product-grid" style={{ marginTop: 26 }}>
                {matched.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div className="load-more-row">
                <Link className="btn btn--ghost" to={`/collections${catalogueFilter}`}>
                  Refine in the full catalogue <ArrowRight size={14} strokeWidth={1.8} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export function CollectionsLandingPage() {
  const { categories } = useStore();
  return (
    <main>
      <Seo
        title="Collections"
        description="Browse every SLEEK Nagercoil collection — men's, women's, kids', sports, casual, formal, sandals, backpacks, handbags, travel bags and luggage. Demonstration catalogue."
      />
      <section className="page-hero" aria-label="All collections">
        <div className="container">
          <Reveal>
            <Breadcrumbs trail={[{ label: 'Collections' }]} />
            <AnimatedTitle as="h1" className="page-hero__title">
              All <em>collections</em>
            </AnimatedTitle>
            <p className="page-hero__desc">
              Eleven worlds, one showroom. Pick a collection to browse its demo styles — or open
              the full catalogue to search, filter and sort everything at once.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper" aria-label="Choose a collection">
        <div className="container">
          <SectionHeading
            eyebrow="Visual discovery"
            title={<>Choose your <em>chapter</em></>}
            action={
              <Link className="link-line" to="/collections">
                Full catalogue <ArrowRight size={13} strokeWidth={1.8} />
              </Link>
            }
          />
          <div className="cat-grid">
            {categories.map((category, index) => (
              <motion.div
                key={category.slug}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.75, delay: (index % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className={`cat-card${index === 0 ? ' cat-card--wide' : index === 1 ? ' cat-card--tall' : index < 4 ? ' cat-card--half' : ' cat-card--third'}`}
              >
                <Link to={`/collections/${category.slug}`} aria-label={`Explore ${category.name}`} style={{ display: 'contents' }}>
                  <img src={category.image} alt={`${category.name} — demonstration imagery`} width={1200} height={900} loading="lazy" decoding="async" />
                  <span className="cat-card__num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <span className="cat-card__body">
                    <span className="cat-card__kicker">{category.group === 'footwear' ? 'Footwear' : 'Bags & Luggage'}</span>
                    <span className="cat-card__title">{category.name}</span>
                    <span className="cat-card__short">{category.short}</span>
                    <span className="cat-card__cta">Explore <ArrowUpRight size={14} strokeWidth={1.8} /></span>
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 36 }}>
            <Link className="btn btn--primary" to="/collections">
              Open the full catalogue <ArrowRight size={14} strokeWidth={1.8} />
            </Link>
            <Link className="btn btn--ghost" to="/collections/bags-luggage">Bags &amp; luggage</Link>
            <Link className="btn btn--ghost" to="/new-arrivals">New arrivals</Link>
            <Link className="btn btn--ghost" to="/collections/brands">Browse by brand</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
