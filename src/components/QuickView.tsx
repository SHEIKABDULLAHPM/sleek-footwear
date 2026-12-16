import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Info, MessageCircle, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { WHATSAPP_DISCLAIMER } from '../config/store';
import { useStore } from '../context/StoreContext';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';
import { categoryLabel, formatINR, parseSizeChips, productEnquiryWithVariant, productGallery } from '../lib/shop';
import { Magnetic } from './Magnetic';

/**
 * Product detail side drawer. It reads the selected product from the store
 * context, so admin edits are reflected when it opens again.
 */
export function QuickView() {
  const { quickViewProduct: product, categories, closeQuickView } = useStore();
  const [active, setActive] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useLockBodyScroll(Boolean(product));

  useEffect(() => {
    setActive(0);
    setVariantIndex(0);
    setSelectedSize(null);
  }, [product?.id]);

  const variants = product?.variants ?? [];
  const activeVariant = variants[variantIndex] ?? variants[0];
  const gallery = product ? productGallery(product, variantIndex) : [];
  const sizeChips = product
    ? product.availableSizes && product.availableSizes.length > 0
      ? product.availableSizes
      : parseSizeChips(product.sizes)
    : [];
  const enquiryHref = product
    ? productEnquiryWithVariant(product, categories, {
        variantName: activeVariant?.name ?? product.colour,
        size: selectedSize,
      })
    : '#';

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!product) return;
      if (event.key === 'Escape') {
        closeQuickView();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement as HTMLElement | null;
      if (event.shiftKey && (activeElement === first || activeElement === closeRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [product, closeQuickView],
  );

  useEffect(() => {
    if (!product) return;
    window.addEventListener('keydown', onKeyDown);
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
      previous?.focus?.();
    };
  }, [product, onKeyDown]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="quickview"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} — product details`}
          key={product.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div
            className="quickview__backdrop"
            onClick={closeQuickView}
            aria-hidden="true"
          />
          <motion.aside
            className="quickview__panel"
            ref={panelRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="quickview__close"
              onClick={closeQuickView}
              aria-label="Close product details"
              ref={closeRef}
            >
              <X size={18} strokeWidth={1.6} />
            </button>

            <div className="quickview__gallery">
              <div className="quickview__main">
                <span className="quickview__gallery-label badge badge--dark">
                  Demo imagery
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={`${gallery[active] ?? gallery[0]}-${variantIndex}`}
                    src={gallery[active] ?? gallery[0]}
                    alt={`${product.name}${activeVariant ? ` in ${activeVariant.name}` : ''} — demonstration product image ${active + 1}`}
                    width={900}
                    height={1100}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  />
                </AnimatePresence>
              </div>
              {gallery.length > 1 && (
                <div className="quickview__thumbs" role="tablist" aria-label="Product images">
                  {gallery.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={active === index}
                      aria-label={`Show image ${index + 1} of ${gallery.length}`}
                      className={`quickview__thumb${active === index ? ' is-active' : ''}`}
                      onClick={() => setActive(index)}
                    >
                      <img
                        src={image}
                        alt=""
                        width={136}
                        height={170}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="quickview__body">
              <p className="quickview__eyebrow">
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{categoryLabel(product, categories)}</span>
                {product.newArrival && <span className="badge badge--accent">New</span>}
              </p>
              <h2 className="quickview__title">{product.name}</h2>
              <div className="quickview__price-row">
                <span className="quickview__price">{formatINR(product.price)}</span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="quickview__was">{formatINR(product.compareAtPrice)}</span>
                )}
                <span className="quickview__price-note">Sample price — not a live offer</span>
              </div>
              <p className="quickview__desc">{product.description}</p>

              {variants.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <p className="quickview__pick-label">
                    Colour — <strong>{activeVariant?.name}</strong>
                  </p>
                  <div className="pdp__swatches" role="radiogroup" aria-label="Choose a colour" style={{ marginTop: 8 }}>
                    {variants.map((variant, index) => (
                      <button
                        key={variant.name}
                        type="button"
                        role="radio"
                        aria-checked={index === variantIndex}
                        aria-label={`${variant.name} colourway`}
                        title={variant.name}
                        className={`pdp__swatch${index === variantIndex ? ' is-active' : ''}`}
                        style={{ background: variant.swatch, width: 36, height: 36 }}
                        onClick={() => { setVariantIndex(index); setActive(0); }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {sizeChips.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <p className="quickview__pick-label">
                    Size {selectedSize && <span style={{ color: 'var(--accent)' }}>— {selectedSize} selected</span>}
                  </p>
                  <div className="pdp__sizes" role="radiogroup" aria-label="Choose a size" style={{ marginTop: 8 }}>
                    {sizeChips.map((size) => (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={selectedSize === size}
                        className={`pdp__size${selectedSize === size ? ' is-active' : ''}`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <dl className="quickview__meta">
                <div className="quickview__meta-item">
                  <dt>Demo brand</dt>
                  <dd>{product.brand}</dd>
                </div>
                <div className="quickview__meta-item">
                  <dt>Category</dt>
                  <dd>{categoryLabel(product, categories)}</dd>
                </div>
                <div className="quickview__meta-item">
                  <dt>Selected colour (demo)</dt>
                  <dd>{activeVariant?.name ?? product.colour}</dd>
                </div>
                <div className="quickview__meta-item">
                  <dt>Material (demo info)</dt>
                  <dd>{product.material}</dd>
                </div>
                <div className="quickview__meta-item">
                  <dt>Selected size (demo)</dt>
                  <dd>{selectedSize ?? 'Not selected yet'}</dd>
                </div>
                <div className="quickview__meta-item">
                  <dt>Reference</dt>
                  <dd>{product.id}</dd>
                </div>
              </dl>

              {product.details.length > 0 && (
                <ul className="quickview__details">
                  {product.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}

              <div className="quickview__cta">
                <Magnetic className="quickview__cta-item">
                  <a
                    className="btn btn--primary btn--block"
                    href={enquiryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={15} strokeWidth={1.8} />
                    Enquire about this product
                  </a>
                </Magnetic>
                <Link
                  className="btn btn--ghost btn--block"
                  to={`/products/${product.slug}`}
                  onClick={closeQuickView}
                >
                  View full details <ArrowRight size={14} strokeWidth={1.7} />
                </Link>
                <Link
                  className="btn btn--ghost btn--block"
                  to={`/collections/${product.categories[0] ?? 'all'}`}
                  onClick={closeQuickView}
                >
                  Explore the collection <ArrowRight size={14} strokeWidth={1.7} />
                </Link>
              </div>

              <p className="quickview__note">
                <Info size={13} strokeWidth={1.7} />
                <span>
                  Demonstration product details — availability, sizes and price are illustrative and
                  must be confirmed with the store. {WHATSAPP_DISCLAIMER}
                </span>
              </p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
