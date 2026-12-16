import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';
import { categoryLabel, defaultFilters, filterProducts, formatINR } from '../lib/shop';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const SUGGESTIONS = ['Sneakers', 'Formal', 'Backpacks', 'Luggage', 'Sandals', 'Women'];

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const { products, categories, openQuickView } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 80);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      previous?.focus?.();
    };
  }, [open, onClose]);

  const trimmed = query.trim();
  const results = useMemo(() => {
    if (trimmed.length === 0) return [];
    return filterProducts(products, categories, {
      ...defaultFilters,
      query: trimmed,
    }).slice(0, 5);
  }, [products, categories, trimmed]);

  const goToResults = () => {
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    navigate(`/collections${params.size > 0 ? `?${params.toString()}` : ''}`);
    onClose();
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    goToResults();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Search the SLEEK demonstration catalogue"
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="container">
            <div className="search-overlay__top">
              <span className="brand" aria-hidden="true">
                <span className="brand__word">SLEEK</span>
                <span className="brand__sub">
                  Demo
                  <br />
                  Search
                </span>
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="Close search"
              >
                <X size={20} strokeWidth={1.6} />
              </button>
            </div>

            <div className="search-overlay__body">
              <p className="search-overlay__prompt">
                <Search size={14} strokeWidth={1.7} />
                Search the demonstration catalogue
              </p>
              <form className="search-overlay__form" role="search" onSubmit={onSubmit}>
                <label className="sr-only" htmlFor="site-search">
                  Search products, categories or demo brands
                </label>
                <input
                  id="site-search"
                  ref={inputRef}
                  className="search-overlay__input"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Sneakers, formals, luggage…"
                  autoComplete="off"
                  spellCheck={false}
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    className="search-overlay__clear"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                  >
                    <X size={15} strokeWidth={1.7} />
                  </button>
                )}
              </form>

              <div className="search-overlay__suggestions">
                <span className="search-overlay__suggestions-label">Try</span>
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="search-chip"
                    onClick={() => {
                      setQuery(suggestion);
                      inputRef.current?.focus();
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              {trimmed.length > 0 && (
                <div className="search-results" aria-live="polite">
                  <div className="search-results__meta">
                    <span>Demo catalogue</span>
                    <span>
                      {results.length > 0 ? 'Select a product to preview' : 'No matches'}
                    </span>
                  </div>
                  {results.length > 0 ? (
                    <>
                      <div className="search-results__list">
                        {results.map((product) => (
                          <button
                            key={product.id}
                            type="button"
                            className="search-result"
                            onClick={() => {
                              openQuickView(product.slug);
                              onClose();
                            }}
                          >
                            <span className="search-result__thumb">
                              <img
                                src={product.images[0]}
                                alt=""
                                width={124}
                                height={124}
                                loading="lazy"
                                decoding="async"
                              />
                            </span>
                            <span>
                              <span className="search-result__name">{product.name}</span>
                              <span className="search-result__meta">
                                {product.brand} · {categoryLabel(product, categories)}
                              </span>
                            </span>
                            <span className="search-result__price">
                              {formatINR(product.price)}
                              <small>Sample price</small>
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="search-results__all">
                        <button type="button" className="btn btn--sm" onClick={goToResults}>
                          View all matches in the catalogue
                          <ArrowRight size={14} strokeWidth={1.7} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="search-results__empty">
                      Nothing matches “{trimmed}”.
                      <span>
                        This demo searches its sample catalogue only. Try a style, category or
                        demo brand such as “Vanta Studio”.
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="search-overlay__foot">
                <span>
                  Searching {products.length} sample products. Prices and details are demonstration
                  content.
                </span>
                <span>
                  <kbd>Esc</kbd> to close
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
