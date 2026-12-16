import { ArrowLeft, ArrowRight, Info, MessageCircle, Plus, Ruler, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Magnetic } from '../components/Magnetic';
import { ProductCard } from '../components/ProductCard';
import { RecentlyViewed } from '../components/RecentlyViewed';
import { SizeGuide } from '../components/SizeGuide';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { WHATSAPP_DISCLAIMER } from '../config/store';
import { useStore } from '../context/StoreContext';
import { categoryLabel, formatINR, parseSizeChips, productEnquiryWithVariant, productGallery, recordRecentlyViewed } from '../lib/shop';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products, categories } = useStore();
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [variantIndex, setVariantIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openPanel, setOpenPanel] = useState<string | null>('description');
  const galleryRef = useRef<HTMLDivElement>(null);

  const product = useMemo(
    () => products.find((item) => item.slug === slug) ?? null,
    [products, slug],
  );

  useEffect(() => {
    if (slug) recordRecentlyViewed(slug);
  }, [slug]);

  useEffect(() => {
    setActive(0);
    setZoomed(false);
    setHoverZoom(false);
    setVariantIndex(0);
    setSelectedSize(null);
    setSizeError(false);
  }, [slug, product?.id]);

  const related = useMemo(() => {
    if (!product) return [];
    const primary = product.categories[0];
    return products
      .filter((item) => item.id !== product.id && item.categories.includes(primary))
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <main className="section section--paper" style={{ paddingTop: 'calc(var(--header-h) + 90px)' }}>
        <Seo title="Product not found" description="This demonstration product could not be found." />
        <div className="container" style={{ textAlign: 'center' }}>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Demo catalogue</p>
          <h1 className="display" style={{ fontSize: 'clamp(42px, 6vw, 84px)', marginTop: 16 }}>
            This pair <em>isn't here</em>
          </h1>
          <p style={{ marginTop: 16, color: 'var(--muted)' }}>
            The product “{slug}” doesn't exist in this demonstration catalogue — it may have been
            removed in the admin demo.
          </p>
          <div style={{ marginTop: 26 }}>
            <Link className="btn btn--dark" to="/collections">
              <ArrowLeft size={14} strokeWidth={1.8} /> Back to the catalogue
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const primaryCategory = categories.find((c) => c.slug === product.categories[0]);
  const categoryPath = primaryCategory ? `/collections/${primaryCategory.slug}` : '/collections';
  const variants = product.variants ?? [];
  const activeVariant = variants[variantIndex] ?? variants[0];
  const gallery = productGallery(product, variantIndex);
  const image = gallery[active] ?? gallery[0] ?? product.images[0];
  const sizeChips = product.availableSizes && product.availableSizes.length > 0
    ? product.availableSizes
    : parseSizeChips(product.sizes);
  const enquiryHref = productEnquiryWithVariant(product, categories, {
    variantName: activeVariant?.name ?? product.colour,
    size: selectedSize,
  });

  const selectVariant = (index: number) => {
    setVariantIndex(index);
    setActive(0);
    setZoomed(false);
    setHoverZoom(false);
  };

  const onGalleryPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = galleryRef.current;
    if (!node || event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    node.style.setProperty('--zoom-x', `${x.toFixed(1)}%`);
    node.style.setProperty('--zoom-y', `${y.toFixed(1)}%`);
  };

  const onEnquireClick = (event: React.MouseEvent) => {
    if (sizeChips.length > 0 && !selectedSize) {
      event.preventDefault();
      setSizeError(true);
      document.getElementById('pdp-sizes')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <main>
      <Seo
        title={product.name}
        description={`${product.name} by ${product.brand} — ${categoryLabel(product, categories)}. Demonstration product, sample price ${formatINR(product.price)}. SLEEK Footwear & Luggage, Nagercoil.`}
        image={image}
        type="product"
      />
      <section className="section section--paper" style={{ paddingTop: 'calc(var(--header-h) + 48px)' }} aria-label={`${product.name} details`}>
        <div className="container">
          <Breadcrumbs
            trail={[
              { label: 'Collections', to: '/collections' },
              ...(primaryCategory ? [{ label: primaryCategory.name, to: categoryPath }] : []),
              { label: product.name },
            ]}
          />

          <div className="pdp">
            <div className="pdp__gallery">
              <div
                ref={galleryRef}
                className={`pdp__main${hoverZoom ? ' is-hover-zoom' : ''}${zoomed ? ' is-pinned-zoom' : ''}`}
                onClick={() => setZoomed((value) => !value)}
                onPointerMove={onGalleryPointerMove}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHoverZoom(true); }}
                onPointerLeave={() => setHoverZoom(false)}
                role="button"
                tabIndex={0}
                aria-label={zoomed ? 'Tap to zoom out' : 'Hover to zoom, tap to pin zoom'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setZoomed((value) => !value);
                  }
                }}
              >
                <span className="pdp__badge-row">
                  {product.newArrival && <span className="badge badge--accent">New arrival</span>}
                  {product.featured && <span className="badge badge--dark">Featured</span>}
                  <span className="badge">Demo imagery</span>
                </span>
                <div className="pdp__zoom-frame">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={`${image}-${variantIndex}`}
                      src={image}
                      alt={`${product.name} in ${activeVariant?.name ?? product.colour} — demonstration product image ${active + 1}`}
                      width={1200}
                      height={1320}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </AnimatePresence>
                </div>
                {activeVariant && (
                  <span className="pdp__variant-label">{activeVariant.name} · demo imagery</span>
                )}
                <span className="pdp__zoom-hint" aria-hidden="true">
                  {zoomed || hoverZoom ? <ZoomOut size={13} strokeWidth={1.8} /> : <ZoomIn size={13} strokeWidth={1.8} />}
                  {zoomed ? 'Pinned zoom — tap to release' : hoverZoom ? 'Zooming — move to inspect' : 'Hover to zoom'}
                </span>
              </div>
              {gallery.length > 1 && (
                <div className="pdp__thumbs" role="tablist" aria-label="Product images">
                  {gallery.map((img, index) => (
                    <button
                      key={`${img}-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={active === index}
                      aria-label={`Show image ${index + 1} of ${gallery.length}`}
                      className={`pdp__thumb${active === index ? ' is-active' : ''}`}
                      onClick={() => setActive(index)}
                    >
                      <img src={img} alt="" width={168} height={200} loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <Reveal>
                <p className="pdp__eyebrow">
                  <span>{product.brand}</span>
                  <span aria-hidden="true">·</span>
                  <Link to={categoryPath} style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                    {categoryLabel(product, categories)}
                  </Link>
                </p>
                <h1 className="pdp__title">{product.name}</h1>
                <div className="pdp__price-row">
                  <span className="pdp__price">{formatINR(product.price)}</span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="pdp__was">{formatINR(product.compareAtPrice)}</span>
                  )}
                  <span className="demo-tag">Sample price — not a live offer</span>
                </div>
                <p className="pdp__desc">{product.description}</p>

                {variants.length > 0 && (
                  <div style={{ marginTop: 26 }}>
                    <p className="eyebrow eyebrow--plain" style={{ color: 'var(--ink)' }}>
                      Colour — <span style={{ color: 'var(--accent)' }}>{activeVariant?.name}</span>
                    </p>
                    <div className="pdp__swatches" role="radiogroup" aria-label="Choose a colour">
                      {variants.map((variant, index) => (
                        <button
                          key={variant.name}
                          type="button"
                          role="radio"
                          aria-checked={index === variantIndex}
                          aria-label={`${variant.name} colourway`}
                          title={variant.name}
                          className={`pdp__swatch${index === variantIndex ? ' is-active' : ''}`}
                          style={{ background: variant.swatch }}
                          onClick={() => selectVariant(index)}
                        />
                      ))}
                    </div>
                    <p className="pdp__selected-line">
                      Selected: <strong>{activeVariant?.name}</strong> · {gallery.length} {gallery.length === 1 ? 'image' : 'images'}
                    </p>
                  </div>
                )}

                {sizeChips.length > 0 && (
                  <div id="pdp-sizes" style={{ marginTop: 26, scrollMarginTop: 140 }}>
                    <p className="eyebrow eyebrow--plain" style={{ color: 'var(--ink)' }}>
                      Size {selectedSize && <span style={{ color: 'var(--accent)' }}>— {selectedSize} selected</span>}
                    </p>
                    <button
                      type="button"
                      className="link-line"
                      style={{ marginTop: 8, fontSize: 10 }}
                      onClick={() => setSizeGuideOpen(true)}
                    >
                      <Ruler size={13} strokeWidth={1.8} /> Size guide
                    </button>
                    <div className="pdp__sizes" role="radiogroup" aria-label="Choose a size">
                      {sizeChips.map((size) => (
                        <button
                          key={size}
                          type="button"
                          role="radio"
                          aria-checked={selectedSize === size}
                          className={`pdp__size${selectedSize === size ? ' is-active' : ''}`}
                          onClick={() => { setSelectedSize(size); setSizeError(false); }}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    <p className="pdp__size-hint" role={sizeError ? 'alert' : undefined} aria-live="polite">
                      {sizeError
                        ? 'Please choose a size first — the WhatsApp enquiry includes it.'
                        : 'Demo sizes only — confirm availability with the store on WhatsApp.'}
                    </p>
                  </div>
                )}

                <dl className="pdp__meta">
                  <div className="visit-row">
                    <dt>Demo brand</dt>
                    <dd>{product.brand}</dd>
                  </div>
                  <div className="visit-row">
                    <dt>Category</dt>
                    <dd>{categoryLabel(product, categories)}</dd>
                  </div>
                  <div className="visit-row">
                    <dt>Selected colour (demo)</dt>
                    <dd>{activeVariant?.name ?? product.colour}</dd>
                  </div>
                  <div className="visit-row">
                    <dt>Material (demo info)</dt>
                    <dd>{product.material}</dd>
                  </div>
                  <div className="visit-row">
                    <dt>Selected size (demo)</dt>
                    <dd>{selectedSize ?? 'Not selected yet'}</dd>
                  </div>
                  <div className="visit-row">
                    <dt>Reference</dt>
                    <dd>{product.id}</dd>
                  </div>
                </dl>

                {product.details.length > 0 && (
                  <ul className="pdp__details">
                    {product.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                )}

                <div className="pdp-accordion">
                  {[
                    { id: 'description', title: 'Product description', body: <p>{product.description}</p> },
                    ...(product.specifications && product.specifications.length > 0
                      ? [{
                          id: 'specs',
                          title: 'Product specifications',
                          body: (
                            <dl className="pdp__meta" style={{ marginTop: 0, borderTop: 0 }}>
                              {product.specifications.map((spec) => (
                                <div className="visit-row" key={spec.label}>
                                  <dt>{spec.label}</dt>
                                  <dd>{spec.value}</dd>
                                </div>
                              ))}
                              <div className="visit-row">
                                <dt>Product code</dt>
                                <dd>{product.id}</dd>
                              </div>
                              <div className="visit-row">
                                <dt>Gender (demo)</dt>
                                <dd>{(product.gender ?? []).join(', ') || '—'}</dd>
                              </div>
                              <div className="visit-row">
                                <dt>Occasion (demo)</dt>
                                <dd>{(product.occasion ?? []).join(', ') || '—'}</dd>
                              </div>
                            </dl>
                          ),
                        }]
                      : []),
                    ...(product.careInstructions && product.careInstructions.length > 0
                      ? [{
                          id: 'care',
                          title: 'Care instructions',
                          body: (
                            <ul>
                              {product.careInstructions.map((care) => (
                                <li key={care}>{care}</li>
                              ))}
                            </ul>
                          ),
                        }]
                      : []),
                    {
                      id: 'additional',
                      title: 'Additional information',
                      body: (
                        <p>
                          Demonstration product — sizing, material and pricing shown are sample
                          details. Confirm fit, availability and care guidance with the store on
                          WhatsApp or in person at the Nagercoil showroom.
                        </p>
                      ),
                    },
                  ].map((panel) => (
                    <div className="pdp-accordion__item" key={panel.id}>
                      <button
                        type="button"
                        className="pdp-accordion__btn"
                        aria-expanded={openPanel === panel.id}
                        aria-controls={`pdp-panel-${panel.id}`}
                        onClick={() => setOpenPanel(openPanel === panel.id ? null : panel.id)}
                      >
                        {panel.title}
                        <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
                      </button>
                      {openPanel === panel.id && (
                        <div className="pdp-accordion__panel" id={`pdp-panel-${panel.id}`} role="region">
                          {panel.body}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pdp__ctas">
                  <Magnetic>
                    <a
                      className="btn btn--primary"
                      href={enquiryHref}
                      onClick={onEnquireClick}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle size={15} strokeWidth={1.8} />
                      Enquire on WhatsApp
                    </a>
                  </Magnetic>
                  <Link className="btn btn--ghost" to={categoryPath}>
                    More in this collection <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                </div>
                <p className="pdp__note">
                  <Info size={14} strokeWidth={1.7} style={{ flex: 'none', marginTop: 2 }} aria-hidden="true" />
                  <span>
                    Demonstration details only — availability, sizes and pricing must be confirmed
                    with the store. {WHATSAPP_DISCLAIMER}
                  </span>
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--ivory" style={{ paddingTop: 0 }} aria-label="Related products">
          <div className="container">
            <div className="related-head">
              <div>
                <p className="eyebrow">Keep browsing</p>
                <h2 className="display" style={{ fontSize: 'clamp(32px, 3.8vw, 54px)', marginTop: 10 }}>
                  You may also <em>like</em>
                </h2>
              </div>
              <Link className="link-line" to={categoryPath}>
                Full collection <ArrowRight size={13} strokeWidth={1.8} />
              </Link>
            </div>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {(() => {
        const fromBrand = products.filter((item) => item.brand === product.brand && item.id !== product.id).slice(0, 4);
        if (fromBrand.length === 0) return null;
        return (
          <section className="section section--ivory" style={{ paddingTop: 0 }} aria-label={`More from ${product.brand}`}>
            <div className="container">
              <SectionHeading
                eyebrow={`More from ${product.brand}`}
                title={<>Same brand, <em>more stories</em></>}
                action={
                  <Link className="link-line" to={`/collections/brands/${product.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                    Brand collection <ArrowRight size={13} strokeWidth={1.8} />
                  </Link>
                }
              />
              <div className="product-grid">
                {fromBrand.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      <section className="section section--paper" style={{ paddingTop: 0 }} aria-label="Recently viewed">
        <div className="container">
          <SectionHeading
            eyebrow="Your browsing trail"
            title={<>Recently <em>viewed</em></>}
          />
          <RecentlyViewed excludeSlug={product.slug} />
        </div>
      </section>

      <section className="section section--paper" style={{ paddingTop: 0 }} aria-label="Back to catalogue">
        <div className="container">
          <SectionHeading
            eyebrow="Continue exploring"
            title={<>Back to the <em>catalogue</em></>}
          />
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link className="btn btn--dark" to="/collections">
              <ArrowLeft size={14} strokeWidth={1.8} /> All collections
            </Link>
            <Link className="btn btn--ghost" to="/new-arrivals">New arrivals</Link>
          </div>
        </div>
      </section>
          <SizeGuide
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        kids={(product.gender ?? []).includes('kids')}
      />
    </main>
  );
}
