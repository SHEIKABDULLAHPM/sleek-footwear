import { ArrowRight, ArrowUpRight, RotateCcw, Search, SearchX, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AnimatedTitle } from '../components/AnimatedTitle';
import { BrandMarquee } from '../components/BrandMarquee';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { useStore } from '../context/StoreContext';
import { availableBrands, brandBySlug, type Brand } from '../data/brands';
import { SORT_OPTIONS, filterProducts, type FilterState, type SortKey } from '../lib/shop';

function BrandTile({ brand, productsCount, delay = 0 }: { brand: Brand; productsCount: number; delay?: number }) {
  return (
    <motion.article
      className="brand-tile"
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="brand-tile__banner" aria-hidden="true">
        <img src={brand.banner} alt="" width={800} height={360} loading="lazy" decoding="async" />
      </div>
      <div className="brand-tile__logo">
        <img src={brand.logo} alt={`${brand.name} logo`} width={320} height={96} loading="lazy" decoding="async" />
      </div>
      <div className="brand-tile__body">
        <h3 className="brand-tile__name">{brand.name}</h3>
        <p className="brand-tile__desc">{brand.description}</p>
        <div className="brand-tile__meta">
          <span className="badge badge--dark">Available at SLEEK</span>
          {brand.isCollaborating && <span className="badge badge--accent">Collaborating</span>}
          <span className="demo-tag">{productsCount} demo {productsCount === 1 ? 'style' : 'styles'}</span>
        </div>
        <Link className="brand-tile__cta" to={`/collections/brands/${brand.slug}`} aria-label={`Explore the ${brand.name} collection`}>
          Explore collection <ArrowUpRight size={14} strokeWidth={1.8} />
        </Link>
      </div>
    </motion.article>
  );
}

export function BrandLandingPage() {
  const { brands, products } = useStore();
  const available = availableBrands(brands);
  const featured = available.filter((brand) => brand.featured);
  const countFor = (name: string) => products.filter((p) => p.brand === name).length;
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);

  return (
    <main>
      <Seo
        title="Brands"
        description="Discover the brands you love at SLEEK Footwear & Luggage, Nagercoil — explore dedicated collections from Nike, PUMA, Adidas, Skechers, Bata and more. Demonstration brand directory."
      />
      <section className="page-hero" aria-label="Discover the brands you love">
        <div className="container">
          <Reveal>
            <Breadcrumbs trail={[{ label: 'Collections', to: '/collections/all' }, { label: 'Brands' }]} />
            <AnimatedTitle as="h1" className="page-hero__title">
              Discover the brands <em>you love.</em>
            </AnimatedTitle>
            <p className="page-hero__desc">
              Explore footwear and lifestyle collections from popular brands, all in one place.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--ivory" style={{ paddingBlock: 'clamp(44px, 5vw, 72px)' }} aria-label="Brands available at SLEEK marquee">
        <div className="container" style={{ marginBottom: 22 }}>
          <Reveal>
            <p className="eyebrow"><span className="section-heading__index">01</span> Brands Available at SLEEK</p>
            <h2 className="display" style={{ fontSize: 'clamp(30px, 3.6vw, 50px)', marginTop: 10 }}>
              Tap a logo, <em>meet the collection</em>
            </h2>
          </Reveal>
        </div>
        <BrandMarquee brands={available} ariaLabel="Brands available at SLEEK" />
      </section>

      {featured.length > 0 && (
        <section className="section section--paper" aria-label="Featured brands">
          <div className="container">
            <SectionHeading
              index="02"
              eyebrow="Featured brands"
              title={<>This season&apos;s <em>spotlight</em></>}
              description="The demo edits we&apos;re proudest of. Logos are typographic demonstration wordmarks — official licensed assets drop in here at launch."
            />
            <div className="brand-directory">
              {featured.map((brand, index) => (
                <BrandTile key={brand.slug} brand={brand} productsCount={countFor(brand.name)} delay={(index % 3) * 0.08} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section--ivory" aria-label="Complete brand directory">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Brand directory"
            title={<>Every brand, <em>one directory</em></>}
            description={`${available.length} brands available through the SLEEK Nagercoil demonstration showroom. Collaboration badges appear only for verified partners.`}
          />
          <div className="brand-directory">
            {available.map((brand, index) => (
              <BrandTile key={brand.slug} brand={brand} productsCount={countFor(brand.name)} delay={(index % 4) * 0.06} />
            ))}
          </div>
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="section section--paper" aria-label="Featured products from our brands">
          <div className="container">
            <SectionHeading
              index="04"
              eyebrow="From the brands"
              title={<>Featured <em>styles</em></>}
              action={
                <Link className="link-line" to="/collections">
                  Full catalogue <ArrowRight size={13} strokeWidth={1.8} />
                </Link>
              }
            />
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section--ink" aria-label="Continue exploring">
        <div className="container">
          <Reveal>
            <p className="eyebrow eyebrow--dark">
              <span className="section-heading__index">05</span> Keep exploring
            </p>
            <AnimatedTitle as="h2" className="big-statement">
              Every brand. <em>Every journey.</em>
            </AnimatedTitle>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 30 }}>
              <Link className="btn btn--primary" to="/collections">
                Explore all collections <ArrowRight size={14} strokeWidth={1.8} />
              </Link>
              <Link className="btn btn--ghost-light" to="/store">Visit the showroom</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

export function BrandPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { brands, products, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const brand = useMemo(() => brandBySlug(slug, brands), [brands, slug]);

  const brandProducts = useMemo(
    () => (brand ? products.filter((p) => p.brand === brand.name) : []),
    [brand, products],
  );

  const brandCategorySlugs = useMemo(() => {
    const slugs = new Set<string>();
    brandProducts.forEach((p) => p.categories.forEach((s) => slugs.add(s)));
    return Array.from(slugs);
  }, [brandProducts]);

  const filters: FilterState = useMemo(
    () => ({
      query: searchParams.get('q') ?? '',
      category: searchParams.get('category') ?? 'all',
      group: 'all',
      brand: brand?.name ?? 'all',
      gender: 'all', colour: 'all', size: 'all', occasion: 'all', material: 'all', style: 'all', priceMax: null,
      sort: (['featured', 'new', 'price-asc', 'price-desc', 'name'] as SortKey[]).includes(
        searchParams.get('sort') as SortKey,
      )
        ? (searchParams.get('sort') as SortKey)
        : 'featured',
    }),
    [searchParams, brand],
  );

  const results = useMemo(
    () => filterProducts(brandProducts, categories, { ...filters, brand: 'all' }),
    [brandProducts, categories, filters],
  );

  const update = (patch: Partial<FilterState>) => {
    const next = { ...filters, ...patch };
    const params = new URLSearchParams();
    if (next.query.trim()) params.set('q', next.query.trim());
    if (next.category !== 'all') params.set('category', next.category);
    if (next.sort !== 'featured') params.set('sort', next.sort);
    setSearchParams(params, { replace: true });
  };

  useEffect(() => {
    if (searchParams.get('brand')) {
      const params = new URLSearchParams(searchParams);
      params.delete('brand');
      setSearchParams(params, { replace: true });
    }
    // Runs once per slug change to normalise legacy ?brand= links.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!brand) {
    return (
      <main className="section section--paper" style={{ paddingTop: 'calc(var(--header-h) + 90px)' }}>
        <Seo title="Brand not found" description="This demonstration brand collection could not be found." />
        <div className="container" style={{ textAlign: 'center' }}>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Brands at SLEEK</p>
          <h1 className="display" style={{ fontSize: 'clamp(42px, 6vw, 84px)', marginTop: 16 }}>
            No brand <em>here</em>
          </h1>
          <p style={{ marginTop: 16, color: 'var(--muted)' }}>
            “{slug}” isn&apos;t in this demo brand directory. Browse every available brand instead.
          </p>
          <div style={{ marginTop: 26 }}>
            <Link className="btn btn--dark" to="/collections/brands">Browse all brands</Link>
          </div>
        </div>
      </main>
    );
  }

  const others = availableBrands(brands).filter((item) => item.slug !== brand.slug);
  const isFiltered =
    filters.query.trim() !== '' || filters.category !== 'all' || filters.sort !== 'featured';

  return (
    <main>
      <Seo
        title={`${brand.name} Collection`}
        description={`${brand.name} at SLEEK Footwear & Luggage, Nagercoil — ${brand.description} Demonstration collection with WhatsApp enquiry.`}
        image={brand.banner}
      />
      <section className="page-hero" aria-label={`${brand.name} collection`}>
        <div className="container">
          <Reveal>
            <Breadcrumbs
              trail={[
                { label: 'Collections', to: '/collections/all' },
                { label: 'Brands', to: '/collections/brands' },
                { label: brand.name },
              ]}
            />
            <div className="brand-hero" style={{ marginTop: 8 }}>
              <div>
                <AnimatedTitle as="h1" className="page-hero__title">
                  {brand.name} <em>collection</em>
                </AnimatedTitle>
                <p className="page-hero__desc">{brand.description}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                  <span className="badge badge--accent">Available at SLEEK</span>
                  {brand.isCollaborating && <span className="badge">Verified collaborating brand</span>}
                  {brand.featured && <span className="badge badge--dark">Featured brand</span>}
                </div>
                <p className="demo-tag" style={{ marginTop: 16, color: 'var(--muted-on-dark)' }}>
                  {brandProducts.length} demo {brandProducts.length === 1 ? 'style' : 'styles'} · Sample prices · Demo wordmark logo
                </p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
                  <a className="btn btn--primary" href="#brand-catalogue">
                    Browse {brand.name} products <ArrowRight size={14} strokeWidth={1.8} />
                  </a>
                  <Link className="btn btn--ghost-light" to="/collections/brands">All brands</Link>
                </div>
              </div>
              <div className="brand-hero__panel">
                <img src={brand.logo} alt={`${brand.name} logo`} width={320} height={96} />
                <p style={{ color: 'var(--muted)', lineHeight: 1.7, fontSize: 14 }}>{brand.note}</p>
                <span className="demo-tag">Demonstration wordmark — official logo asset replaces this at launch.</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper" style={{ paddingTop: 'clamp(44px, 5vw, 72px)' }} aria-label={`${brand.name} products`}>
        <div className="container">
          <div className="brand-hero__media" style={{ marginBottom: 36 }}>
            <img src={brand.banner} alt={`${brand.name} collection banner — demonstration imagery`} width={1600} height={700} loading="lazy" decoding="async" style={{ height: 320 }} />
          </div>

          <Reveal>
            <p className="eyebrow"><span className="section-heading__index">01</span> About {brand.name}</p>
            <h2 className="display" style={{ fontSize: 'clamp(30px, 3.6vw, 50px)', marginTop: 10, maxWidth: '24ch' }}>
              {brand.name}, <em>the SLEEK way</em>
            </h2>
            <p style={{ marginTop: 14, color: 'var(--muted)', lineHeight: 1.8, maxWidth: '62ch' }}>
              {brand.description} Explore the edit below — every style is demonstration content
              with sample pricing, and each product opens its full story with a WhatsApp enquiry
              to the Nagercoil branch.
            </p>
          </Reveal>

          <div id="brand-catalogue" style={{ marginTop: 44, scrollMarginTop: 120 }}>
            <SectionHeading
              eyebrow={`${brand.name} catalogue`}
              title={<>Shop <em>{brand.name}</em></>}
              description={`${results.length} of ${brandProducts.length} demo styles shown.`}
            />

            <div className="filter-bar" style={{ position: 'static', marginBottom: 18 }}>
              <div className="filter-bar__inner">
                <div className="filter-search" role="search">
                  <Search size={16} strokeWidth={1.7} aria-hidden="true" style={{ color: 'var(--muted)', flex: 'none' }} />
                  <label className="sr-only" htmlFor="brand-search">Search {brand.name} products</label>
                  <input
                    id="brand-search"
                    type="search"
                    value={filters.query}
                    placeholder={`Search ${brand.name} styles…`}
                    onChange={(e) => update({ query: e.target.value })}
                  />
                  {filters.query && (
                    <button type="button" onClick={() => update({ query: '' })} aria-label="Clear search" style={{ background: 'none', border: 0, cursor: 'pointer', display: 'inline-flex', padding: 4 }}>
                      <X size={15} strokeWidth={1.8} />
                    </button>
                  )}
                </div>
                <div className="filter-select">
                  <label htmlFor="brand-category">Category</label>
                  <select id="brand-category" value={filters.category} onChange={(e) => update({ category: e.target.value })}>
                    <option value="all">All {brand.name}</option>
                    {categories
                      .filter((c) => brandCategorySlugs.includes(c.slug))
                      .map((c) => (
                        <option key={c.slug} value={c.slug}>{c.name}</option>
                      ))}
                  </select>
                </div>
                <div className="filter-select">
                  <label htmlFor="brand-sort">Sort</label>
                  <select id="brand-sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <button type="button" className="filter-clear" disabled={!isFiltered} onClick={() => setSearchParams({}, { replace: true })}>
                  <RotateCcw size={13} strokeWidth={1.8} /> Clear
                </button>
              </div>
            </div>

            <p className="catalogue-count" role="status" aria-live="polite">
              {results.length} demo {results.length === 1 ? 'style' : 'styles'}
              {filters.query.trim() ? ` for “${filters.query.trim()}”` : ''} · Sample prices
            </p>

            {results.length === 0 ? (
              brandProducts.length === 0 ? (
                <div className="catalogue-empty">
                  <h3>No {brand.name} demo styles yet</h3>
                  <p>This brand is listed as available at SLEEK, but no demonstration products are tagged yet. Explore other brands or the full catalogue.</p>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 22 }}>
                    <Link className="btn btn--dark" to="/collections/brands">Browse all brands</Link>
                    <Link className="btn btn--ghost" to="/collections">Full catalogue</Link>
                  </div>
                </div>
              ) : (
                <div className="catalogue-empty">
                  <SearchX size={30} strokeWidth={1.5} style={{ margin: '0 auto', color: 'var(--accent)' }} aria-hidden="true" />
                  <h3>No matches in this {brand.name} edit</h3>
                  <p>Try a different search or category, or clear the filters to see every {brand.name} demo style.</p>
                  <button type="button" className="btn btn--dark" style={{ marginTop: 22 }} onClick={() => setSearchParams({}, { replace: true })}>
                    <RotateCcw size={14} strokeWidth={1.8} /> Clear filters
                  </button>
                </div>
              )
            ) : (
              <motion.div className="product-grid" layout aria-label={`${brand.name} product results`}>
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </section>

      <section className="section section--ivory" aria-label="Related collections">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Related collections"
            title={<>More to <em>discover</em></>}
            action={
              <Link className="link-line" to="/collections/brands">
                All brands <ArrowRight size={13} strokeWidth={1.8} />
              </Link>
            }
          />
          <div className="related-cats">
            {others.slice(0, 4).map((other) => (
              <Link key={other.slug} to={`/collections/brands/${other.slug}`} aria-label={`Explore the ${other.name} collection`}>
                <img src={other.banner} alt={`${other.name} — demonstration imagery`} width={800} height={600} loading="lazy" decoding="async" />
                <span>{other.name}</span>
              </Link>
            ))}
          </div>
          <nav className="brand-rail" style={{ marginTop: 26 }} aria-label="All available brands">
            {others.map((other) => (
              <Link key={other.slug} to={`/collections/brands/${other.slug}`}>
                <img src={other.logo} alt="" width={128} height={52} loading="lazy" decoding="async" />
                {other.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </main>
  );
}
