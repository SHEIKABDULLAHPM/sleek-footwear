import { ArrowRight, RotateCcw, Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { Seo } from '../components/Seo';
import { useStore } from '../context/StoreContext';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';
import {
  SORT_OPTIONS,
  defaultFilters,
  filterProducts,
  formatINR,
  isCategorySlug,
  parseSizeChips,
  type FilterState,
  type SortKey,
} from '../lib/shop';

const PAGE_SIZE = 12;
const VALID_SORTS: SortKey[] = ['featured', 'new', 'price-asc', 'price-desc', 'name'];

const QUICK_FILTERS: { label: string; patch: Partial<FilterState> }[] = [
  { label: 'New arrivals', patch: { category: 'all', group: 'all', sort: 'new' } },
  { label: 'Featured', patch: { category: 'all', group: 'all', sort: 'featured' } },
  { label: 'Sports', patch: { category: 'sports', sort: 'featured' } },
  { label: 'Formal', patch: { category: 'formal', sort: 'featured' } },
  { label: 'Bags & luggage', patch: { category: 'all', group: 'bags', sort: 'featured' } },
  { label: 'Under ₹3,000', patch: { category: 'all', group: 'all', sort: 'price-asc' } },
];

function filtersFromParams(params: URLSearchParams, validCategories: string[]): FilterState {
  const category = params.get('category') ?? 'all';
  const groupRaw = params.get('group');
  const sortRaw = params.get('sort') as SortKey | null;
  return {
    query: params.get('q') ?? '',
    category: isCategorySlug(category, validCategories.map((slug) => ({ slug } as never))) || category === 'all' ? category : 'all',
    group: groupRaw === 'footwear' || groupRaw === 'bags' ? groupRaw : 'all',
    brand: params.get('brand') ?? 'all',
    gender: params.get('gender') ?? 'all',
    colour: params.get('colour') ?? 'all',
    size: params.get('size') ?? 'all',
    occasion: params.get('occasion') ?? 'all',
    material: params.get('material') ?? 'all',
    style: params.get('style') ?? 'all',
    priceMax: params.get('price') ? Number(params.get('price')) : null,
    sort: sortRaw && VALID_SORTS.includes(sortRaw) ? sortRaw : 'featured',
  };
}

function filtersToParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.category !== 'all') params.set('category', filters.category);
  else if (filters.group !== 'all') params.set('group', filters.group);
  if (filters.brand !== 'all') params.set('brand', filters.brand);
  if (filters.gender !== 'all') params.set('gender', filters.gender);
  if (filters.colour !== 'all') params.set('colour', filters.colour);
  if (filters.size !== 'all') params.set('size', filters.size);
  if (filters.occasion !== 'all') params.set('occasion', filters.occasion);
  if (filters.material !== 'all') params.set('material', filters.material);
  if (filters.style !== 'all') params.set('style', filters.style);
  if (filters.priceMax !== null) params.set('price', String(filters.priceMax));
  if (filters.sort !== 'featured') params.set('sort', filters.sort);
  return params;
}

export function CataloguePage() {
  const { products, categories, brands } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [sheetOpen, setSheetOpen] = useState(false);

  useLockBodyScroll(sheetOpen);

  const categorySlugs = useMemo(() => categories.map((c) => c.slug), [categories]);
  const filters = useMemo(
    () => filtersFromParams(searchParams, categorySlugs),
    [searchParams, categorySlugs],
  );

  const results = useMemo(
    () => filterProducts(products, categories, filters),
    [products, categories, filters],
  );

  const visible = results.slice(0, visibleCount);
  const isDefault = JSON.stringify(filters) === JSON.stringify(defaultFilters);
  const priceCapActive =
    QUICK_FILTERS[5].label === 'Under ₹3,000' && filters.sort === 'price-asc' && filters.category === 'all' && filters.group === 'all';

  // Cheap-products quick filter is expressed today via sort; honour the cap in results.
  const displayResults = useMemo(() => {
    if (!priceCapActive) return results;
    return results.filter((p) => p.price <= 3000);
  }, [results, priceCapActive]);

  const displayVisible = displayResults.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchParams.toString()]);

  const update = (patch: Partial<FilterState>) => {
    const next = { ...filters, ...patch };
    if (patch.category !== undefined && patch.category !== 'all') next.group = 'all';
    if (patch.group !== undefined && patch.group !== 'all') next.category = 'all';
    setSearchParams(filtersToParams(next), { replace: true });
  };

  const clearAll = () => setSearchParams({}, { replace: true });

  const activeChips: { label: string; clear: () => void }[] = [];
  if (filters.query.trim())
    activeChips.push({ label: `“${filters.query.trim()}”`, clear: () => update({ query: '' }) });
  if (filters.category !== 'all') {
    const name = categories.find((c) => c.slug === filters.category)?.name ?? filters.category;
    activeChips.push({ label: name, clear: () => update({ category: 'all' }) });
  }
  if (filters.group !== 'all')
    activeChips.push({
      label: filters.group === 'bags' ? 'Bags & Luggage' : 'Footwear',
      clear: () => update({ group: 'all' }),
    });
  if (filters.brand !== 'all')
    activeChips.push({ label: filters.brand, clear: () => update({ brand: 'all' }) });
  if (filters.sort !== 'featured')
    activeChips.push({
      label: SORT_OPTIONS.find((o) => o.value === filters.sort)?.label ?? filters.sort,
      clear: () => update({ sort: 'featured' }),
    });
  if (filters.gender !== 'all')
    activeChips.push({ label: filters.gender === 'unisex' ? 'Unisex' : filters.gender[0].toUpperCase() + filters.gender.slice(1), clear: () => update({ gender: 'all' }) });
  if (filters.colour !== 'all')
    activeChips.push({ label: filters.colour, clear: () => update({ colour: 'all' }) });
  if (filters.size !== 'all')
    activeChips.push({ label: filters.size, clear: () => update({ size: 'all' }) });
  if (filters.occasion !== 'all')
    activeChips.push({ label: filters.occasion[0].toUpperCase() + filters.occasion.slice(1), clear: () => update({ occasion: 'all' }) });
  if (filters.material !== 'all')
    activeChips.push({ label: filters.material, clear: () => update({ material: 'all' }) });
  if (filters.style !== 'all')
    activeChips.push({ label: filters.style, clear: () => update({ style: 'all' }) });
  if (filters.priceMax !== null)
    activeChips.push({ label: `Under ${formatINR(filters.priceMax)}`, clear: () => update({ priceMax: null }) });

  const facetOptions = useMemo(() => {
    const uniq = (values: string[]) => Array.from(new Set(values.filter(Boolean))).sort();
    const genders = uniq(products.flatMap((prod) => prod.gender ?? []));
    const colours = uniq(products.flatMap((prod) => [prod.colour, ...(prod.variants ?? []).map((v) => v.name)]));
    const sizes = uniq(products.flatMap((prod) => (prod.availableSizes && prod.availableSizes.length > 0 ? prod.availableSizes : parseSizeChips(prod.sizes))));
    const occasions = uniq(products.flatMap((prod) => prod.occasion ?? []));
    const materials = uniq(products.map((prod) => prod.material.split(',')[0].split('(')[0].trim()).filter((m) => m.length > 2 && m.length < 42));
    const styles = uniq(products.map((prod) => prod.styleTag ?? '').filter(Boolean));
    const maxPrice = Math.max(0, ...products.map((prod) => prod.price));
    return { genders, colours, sizes, occasions, materials, styles, maxPrice };
  }, [products]);

  const collectionTitle = filters.category !== 'all'
    ? (categories.find((c) => c.slug === filters.category)?.name ?? 'Catalogue')
    : filters.group === 'bags' ? 'Bags & Luggage' : filters.group === 'footwear' ? 'Footwear' : 'Product Catalogue';

  const renderFacetSelect = (idPrefix: string) => (
    <>
      <div className="filter-select">
        <label htmlFor={`${idPrefix}-gender`}>Gender</label>
        <select id={`${idPrefix}-gender`} value={filters.gender} onChange={(e) => update({ gender: e.target.value })}>
          <option value="all">Everyone</option>
          {facetOptions.genders.map((g) => (<option key={g} value={g}>{g === 'unisex' ? 'Unisex' : g[0].toUpperCase() + g.slice(1)}</option>))}
        </select>
      </div>
      <div className="filter-select">
        <label htmlFor={`${idPrefix}-colour`}>Colour</label>
        <select id={`${idPrefix}-colour`} value={filters.colour} onChange={(e) => update({ colour: e.target.value })}>
          <option value="all">All colours</option>
          {facetOptions.colours.map((c) => (<option key={c} value={c}>{c}</option>))}
        </select>
      </div>
      <div className="filter-select">
        <label htmlFor={`${idPrefix}-size`}>Size</label>
        <select id={`${idPrefix}-size`} value={filters.size} onChange={(e) => update({ size: e.target.value })}>
          <option value="all">All sizes</option>
          {facetOptions.sizes.map((s) => (<option key={s} value={s}>{s}</option>))}
        </select>
      </div>
      {facetOptions.occasions.length > 0 && (
        <div className="filter-select">
          <label htmlFor={`${idPrefix}-occasion`}>Occasion</label>
          <select id={`${idPrefix}-occasion`} value={filters.occasion} onChange={(e) => update({ occasion: e.target.value })}>
            <option value="all">All occasions</option>
            {facetOptions.occasions.map((o) => (<option key={o} value={o}>{o[0].toUpperCase() + o.slice(1)}</option>))}
          </select>
        </div>
      )}
      {facetOptions.materials.length > 0 && (
        <div className="filter-select">
          <label htmlFor={`${idPrefix}-material`}>Material</label>
          <select id={`${idPrefix}-material`} value={filters.material} onChange={(e) => update({ material: e.target.value })}>
            <option value="all">All materials</option>
            {facetOptions.materials.map((m) => (<option key={m} value={m}>{m}</option>))}
          </select>
        </div>
      )}
      {facetOptions.styles.length > 0 && (
        <div className="filter-select">
          <label htmlFor={`${idPrefix}-style`}>Style</label>
          <select id={`${idPrefix}-style`} value={filters.style} onChange={(e) => update({ style: e.target.value })}>
            <option value="all">All styles</option>
            {facetOptions.styles.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
        </div>
      )}
      <div className="filter-select">
        <label htmlFor={`${idPrefix}-price`}>Price</label>
        <select
          id={`${idPrefix}-price`}
          value={filters.priceMax === null ? 'all' : String(filters.priceMax)}
          onChange={(e) => update({ priceMax: e.target.value === 'all' ? null : Number(e.target.value) })}
        >
          <option value="all">Any price</option>
          {[2000, 3000, 4000, 5000].filter((v) => v < facetOptions.maxPrice).map((v) => (
            <option key={v} value={v}>Under {formatINR(v)}</option>
          ))}
          <option value={facetOptions.maxPrice}>Up to {formatINR(facetOptions.maxPrice)}</option>
        </select>
      </div>
    </>
  );

  return (
    <main>
      <Seo title="Product Catalogue" description="Search, filter and sort the SLEEK Nagercoil demonstration catalogue — footwear, bags and luggage with sample pricing and WhatsApp enquiry." />
      <section className="page-hero" aria-label="Product catalogue">
        <div className="container">
          <Reveal>
            <p className="page-hero__crumb">
              <Link to="/" style={{ color: 'inherit' }}>Home</Link>
              <span aria-hidden="true">/</span> Catalogue
            </p>
            <h1 className="page-hero__title">
              {collectionTitle.split(' ').map((word, i, arr) => i === arr.length - 1 ? <em key={i}> {word}</em> : ` ${word}`)}
            </h1>
            <p className="page-hero__desc">
              Every style below is demonstration content with sample pricing. Showing{' '}
              {displayResults.length} of {products.length} demo styles — search, filter and sort
              freely, then tap any product for its full story and WhatsApp enquiry.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper" style={{ paddingTop: 0 }} aria-label="Browse products">
        <div className="filter-bar">
          <div className="container filter-bar__inner">
            <div className="filter-search" role="search">
              <Search size={16} strokeWidth={1.7} aria-hidden="true" style={{ color: 'var(--muted)', flex: 'none' }} />
              <label className="sr-only" htmlFor="catalogue-search">Search the demo catalogue</label>
              <input
                id="catalogue-search"
                type="search"
                value={filters.query}
                placeholder="Search sneakers, luggage, brands…"
                onChange={(e) => update({ query: e.target.value })}
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => update({ query: '' })}
                  aria-label="Clear search"
                  style={{ background: 'none', border: 0, cursor: 'pointer', display: 'inline-flex', padding: 4 }}
                >
                  <X size={15} strokeWidth={1.8} />
                </button>
              )}
            </div>

            <div className="filter-select">
              <label htmlFor="filter-category">Category</label>
              <select
                id="filter-category"
                value={filters.category === 'all' && filters.group !== 'all' ? 'all' : filters.category}
                onChange={(e) => update({ category: e.target.value })}
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-select">
              <label htmlFor="filter-group">Collection</label>
              <select
                id="filter-group"
                value={filters.group}
                onChange={(e) => update({ group: e.target.value as FilterState['group'] })}
              >
                <option value="all">All</option>
                <option value="footwear">Footwear</option>
                <option value="bags">Bags &amp; Luggage</option>
              </select>
            </div>

            <div className="filter-select">
              <label htmlFor="filter-brand">Brand</label>
              <select
                id="filter-brand"
                value={filters.brand}
                onChange={(e) => update({ brand: e.target.value })}
              >
                <option value="all">All brands</option>
                {brands.map((b) => (
                  <option key={b.name} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-select">
              <label htmlFor="filter-sort">Sort</label>
              <select
                id="filter-sort"
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value as SortKey })}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <button type="button" className="filter-clear" onClick={clearAll} disabled={isDefault}>
              <RotateCcw size={13} strokeWidth={1.8} /> Clear all
            </button>
          </div>
        </div>

        <div className="container catalogue-layout">
          <aside className="catalogue-sidebar" aria-label="Catalogue filters">
            <p className="eyebrow eyebrow--plain" style={{ marginBottom: 14 }}>Filter by</p>
            {renderFacetSelect('side')}
            <button type="button" className="filter-clear btn--block" onClick={clearAll} disabled={isDefault} style={{ marginTop: 6 }}>
              <RotateCcw size={13} strokeWidth={1.8} /> Clear all filters
            </button>
            <p className="demo-tag" style={{ marginTop: 16 }}>
              Filters apply instantly and combine — counts update live.
            </p>
          </aside>
          <div className="catalogue-main">
          <div className="mobile-filter-bar">
            <button type="button" onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
              <SlidersHorizontal size={15} strokeWidth={1.8} /> Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ''}
            </button>
            <button type="button" onClick={() => document.getElementById('catalogue-search')?.focus()}>
              <Search size={15} strokeWidth={1.8} /> Search
            </button>
          </div>

          <div className="quick-chips" aria-label="Quick filters">
            {QUICK_FILTERS.map((chip) => {
              const active =
                (chip.label === 'New arrivals' && filters.sort === 'new') ||
                (chip.label === 'Featured' && filters.sort === 'featured' && activeChips.length === 0) ||
                (chip.label === 'Sports' && filters.category === 'sports') ||
                (chip.label === 'Formal' && filters.category === 'formal') ||
                (chip.label === 'Bags & luggage' && filters.group === 'bags') ||
                (chip.label === 'Under ₹3,000' && priceCapActive);
              return (
                <button
                  key={chip.label}
                  type="button"
                  className={active ? 'is-active' : ''}
                  aria-pressed={active}
                  onClick={() => update(chip.patch)}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {activeChips.length > 0 && (
            <div className="active-filters" aria-label="Active filters">
              <span>Showing:</span>
              {activeChips.map((chip) => (
                <button key={chip.label} type="button" onClick={chip.clear} aria-label={`Remove filter ${chip.label}`}>
                  {chip.label} <X size={12} strokeWidth={2} />
                </button>
              ))}
            </div>
          )}

          <p className="catalogue-count" role="status" aria-live="polite">
            {displayResults.length} demo {displayResults.length === 1 ? 'style' : 'styles'}
            {filters.query.trim() ? ` for “${filters.query.trim()}”` : ''}
            {' · '}Sample prices
          </p>

          {displayResults.length === 0 ? (
            <motion.div
              className="catalogue-empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <SearchX size={30} strokeWidth={1.5} style={{ margin: '0 auto', color: 'var(--accent)' }} aria-hidden="true" />
              {filters.query.trim() ? (
                <>
                  <h3>No results for “{filters.query.trim()}”</h3>
                  <p>Check the spelling, or try a popular category below.</p>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 18 }}>
                    {['men', 'women', 'sports', 'casual'].map((slug) => (
                      <Link key={slug} className="btn btn--ghost btn--sm" to={`/collections/${slug}`}>
                        {categories.find((c) => c.slug === slug)?.name ?? slug}
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h3>No products match these filters</h3>
                  <p>Try removing a filter or two — or explore another collection.</p>
                </>
              )}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 22 }}>
                <button type="button" className="btn btn--dark" onClick={clearAll}>
                  <RotateCcw size={14} strokeWidth={1.8} /> Clear all filters
                </button>
                <Link className="btn btn--ghost" to="/collections/all">Explore other collections</Link>
              </div>
            </motion.div>
          ) : (
            <>
              <motion.div className="product-grid" layout aria-label="Product results">
                {displayVisible.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
              {visible.length < displayResults.length && (
                <div className="load-more-row">
                  <button
                    type="button"
                    className="btn btn--dark"
                    onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  >
                    Load more styles <ArrowRight size={14} strokeWidth={1.8} />
                  </button>
                </div>
              )}
            </>
          )}

          <p className="demo-tag" style={{ marginTop: 36 }}>
            Prices, availability and product details are demonstration content — confirm in store.
          </p>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {sheetOpen && (
          <motion.div
            className="filter-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSheetOpen(false)}
            role="presentation"
          >
            <motion.div
              className="filter-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Catalogue filters"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="filter-sheet__head">
                <h2>Filters</h2>
                <button type="button" className="admin-icon-btn" onClick={() => setSheetOpen(false)} aria-label="Close filters">
                  <X size={17} strokeWidth={1.7} />
                </button>
              </div>
              <div className="filter-search">
                <Search size={16} strokeWidth={1.7} aria-hidden="true" style={{ color: 'var(--muted)', flex: 'none' }} />
                <label className="sr-only" htmlFor="sheet-search">Search the demo catalogue</label>
                <input id="sheet-search" type="search" value={filters.query} placeholder="Search sneakers, luggage, brands…" onChange={(e) => update({ query: e.target.value })} />
              </div>
              <div className="filter-select">
                <label htmlFor="sheet-category">Category</label>
                <select id="sheet-category" value={filters.category} onChange={(e) => update({ category: e.target.value })}>
                  <option value="all">All categories</option>
                  {categories.map((c) => (<option key={c.slug} value={c.slug}>{c.name}</option>))}
                </select>
              </div>
              <div className="filter-select">
                <label htmlFor="sheet-group">Collection</label>
                <select id="sheet-group" value={filters.group} onChange={(e) => update({ group: e.target.value as FilterState['group'] })}>
                  <option value="all">All</option>
                  <option value="footwear">Footwear</option>
                  <option value="bags">Bags &amp; Luggage</option>
                </select>
              </div>
              <div className="filter-select">
                <label htmlFor="sheet-brand">Brand</label>
                <select id="sheet-brand" value={filters.brand} onChange={(e) => update({ brand: e.target.value })}>
                  <option value="all">All brands</option>
                  {brands.map((b) => (<option key={b.name} value={b.name}>{b.name}</option>))}
                </select>
              </div>
              {renderFacetSelect('sheet')}
              <div className="filter-select">
                <label htmlFor="sheet-sort">Sort</label>
                <select id="sheet-sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
                  {SORT_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                </select>
              </div>
              <p className="catalogue-count" style={{ marginTop: 6 }}>{displayResults.length} demo styles</p>
              <div className="filter-sheet__foot">
                <button type="button" className="btn btn--ghost" onClick={clearAll} disabled={isDefault}>
                  <RotateCcw size={13} strokeWidth={1.8} /> Clear all
                </button>
                <button type="button" className="btn btn--primary" onClick={() => setSheetOpen(false)}>
                  Show results
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
