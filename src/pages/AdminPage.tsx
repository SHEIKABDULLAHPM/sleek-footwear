import {
  Check,
  Eye,
  Info,
  LayoutGrid,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useStore, type ProductInput } from '../context/StoreContext';
import type { Category } from '../data/categories';
import type { ColourVariant, Product } from '../data/products';
import type { Promotion } from '../data/promotions';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';
import { formatINR, parseSizeChips, slugify } from '../lib/shop';

type AdminTab = 'overview' | 'products' | 'categories' | 'brands' | 'promotions' | 'announcements';
type ModalState =
  | { kind: 'closed' }
  | { kind: 'add-product' }
  | { kind: 'edit-product'; product: Product }
  | { kind: 'delete-product'; product: Product }
  | { kind: 'add-category' }
  | { kind: 'edit-category'; category: Category }
  | { kind: 'delete-category'; category: Category }
  | { kind: 'add-brand' }
  | { kind: 'edit-brand'; name: string }
  | { kind: 'delete-brand'; name: string }
  | { kind: 'add-promotion' }
  | { kind: 'edit-promotion'; promotion: Promotion }
  | { kind: 'delete-promotion'; promotion: Promotion };

const DEMO_IMAGES = [
  '/images/p-meridian-court.webp',
  '/images/p-orbit-runner.webp',
  '/images/p-city-tote.webp',
  '/images/p-cloud-carryon.webp',
  '/images/p-sienna-oxford.webp',
  '/images/p-dune-slide.webp',
  '/images/p-cobalt-daypack.webp',
  '/images/cat-casual.webp',
  '/images/p-ivory-court.webp',
  '/images/p-gallery-court.webp',
  '/images/p-gallery-high.webp',
  '/images/p-gallery-runner.webp',
  '/images/p-aero-knit.webp',
  '/images/p-studio-trainer.webp',
  '/images/p-sienna-oxford-alt.webp',
  '/images/p-coach-slipon.webp',
  '/images/p-solstice-runner.webp',
  '/images/p-street-utility.webp',
];

interface ProductForm {
  name: string;
  brand: string;
  price: string;
  compareAtPrice: string;
  colour: string;
  material: string;
  sizes: string;
  description: string;
  details: string;
  image: string;
  categories: string[];
  featured: boolean;
  newArrival: boolean;
  variants: ColourVariant[];
  sizeList: string[];
}

const emptyForm = (brands: { name: string }[]): ProductForm => ({
  name: '',
  brand: brands[0]?.name ?? '',
  price: '',
  compareAtPrice: '',
  colour: '',
  material: '',
  sizes: 'Demo sizes: UK 6–11',
  description: '',
  details: '',
  image: DEMO_IMAGES[0],
  categories: [],
  featured: false,
  newArrival: false,
  variants: [],
  sizeList: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
});

const formFromProduct = (product: Product): ProductForm => ({
  name: product.name,
  brand: product.brand,
  price: String(product.price),
  compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
  colour: product.colour,
  material: product.material,
  sizes: product.sizes,
  description: product.description,
  details: product.details.join('\n'),
  image: product.images[0] ?? DEMO_IMAGES[0],
  categories: [...product.categories],
  featured: product.featured,
  newArrival: product.newArrival,
  variants: (product.variants ?? []).map((v) => ({ ...v, images: [...v.images] })),
  sizeList: product.availableSizes && product.availableSizes.length > 0
    ? [...product.availableSizes]
    : parseSizeChips(product.sizes),
});

const formToInput = (form: ProductForm, existing?: Product): ProductInput => {
  const price = Number(form.price) || 0;
  const compare = Number(form.compareAtPrice) || undefined;
  const baseImages = existing?.images ?? [form.image];
  const images = [form.image, ...baseImages.filter((img) => img !== form.image)].slice(0, 3);
  return {
    id: existing?.id,
    slug: existing?.slug,
    name: form.name.trim(),
    brand: form.brand,
    categories: form.categories.length > 0 ? form.categories : undefined as never,
    price,
    compareAtPrice: compare && compare > price ? compare : undefined,
    featured: form.featured,
    newArrival: form.newArrival,
    description: form.description.trim(),
    details: form.details.split('\n').map((line) => line.trim()).filter(Boolean),
    images,
    colour: form.colour.trim() || form.variants[0]?.name || 'Demo colour',
    variants: form.variants.length > 0 ? form.variants : undefined,
    availableSizes: form.sizeList.length > 0 ? form.sizeList : undefined,
    material: form.material.trim() || 'Demo specification',
    sizes: form.sizes.trim() || 'Demo sizes to be confirmed',
  } as ProductInput;
};

export function AdminPage() {
  const {
    products,
    categories,
    brands,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    addBrand,
    updateBrand,
    deleteBrand,
    promotions,
    announcements,
    setAnnouncements,
    addPromotion,
    updatePromotion,
    deletePromotion,
    resetDemoData,
    openQuickView,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState<ModalState>({ kind: 'closed' });
  const [form, setForm] = useState<ProductForm>(() => emptyForm(brands));
  const [catForm, setCatForm] = useState({ name: '', short: '', description: '', group: 'footwear' as Category['group'], image: DEMO_IMAGES[0] });
  const emptyBrandForm = { name: '', note: '', description: '', logo: '/images/brands/nike.svg', banner: DEMO_IMAGES[0], isAvailable: true, isCollaborating: false, featured: false };
  const [brandForm, setBrandForm] = useState(emptyBrandForm);
  const [promoForm, setPromoForm] = useState({ title: '', kicker: 'Demo campaign', description: '', ctaLabel: 'Explore', ctaTo: '/collections', image: DEMO_IMAGES[0], badge: '', visible: true });
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useLockBodyScroll(modal.kind !== 'closed');

  const showToast = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  };

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (modal.kind !== 'closed') return;
    setForm(emptyForm(brands));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brands.length]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.brand, p.colour, p.id, ...p.categories].join(' ').toLowerCase().includes(q),
    );
  }, [products, query]);

  const featuredCount = products.filter((p) => p.featured).length;
  const newCount = products.filter((p) => p.newArrival).length;
  const avgPrice = products.length
    ? Math.round(products.reduce((sum, p) => sum + p.price, 0) / products.length)
    : 0;

  const openAddProduct = () => {
    setForm(emptyForm(brands));
    setModal({ kind: 'add-product' });
  };
  const openEditProduct = (product: Product) => {
    setForm(formFromProduct(product));
    setModal({ kind: 'edit-product', product });
  };

  const onProductSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price) return;
    if (modal.kind === 'edit-product') {
      const input = formToInput(form, modal.product);
      updateProduct(modal.product.id, input);
      showToast(`“${input.name}” updated in the demo catalogue.`);
    } else {
      const created = addProduct(formToInput(form));
      showToast(`“${created.name}” added to the demo catalogue.`);
    }
    setModal({ kind: 'closed' });
  };

  const onCategorySubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!catForm.name.trim()) return;
    if (modal.kind === 'edit-category') {
      updateCategory(modal.category.slug, {
        name: catForm.name.trim(),
        short: catForm.short.trim(),
        description: catForm.description.trim(),
        group: catForm.group,
        image: catForm.image,
      });
      showToast(`Category “${catForm.name.trim()}” updated.`);
    } else {
      const created = addCategory({
        name: catForm.name.trim(),
        short: catForm.short.trim() || 'New demo category',
        description: catForm.description.trim(),
        group: catForm.group,
        image: catForm.image,
      });
      showToast(`Category “${created.name}” created (/${created.slug}).`);
    }
    setModal({ kind: 'closed' });
  };

  const onBrandSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!brandForm.name.trim()) return;
    if (modal.kind === 'edit-brand') {
      const error = updateBrand(modal.name, brandForm);
      showToast(error ?? `Brand “${brandForm.name.trim()}” updated.`);
    } else {
      addBrand({
        name: brandForm.name,
        logo: brandForm.logo,
        wordmark: brandForm.name.trim().toUpperCase(),
        description: brandForm.description,
        note: brandForm.note,
        banner: brandForm.banner,
        accent: '#11120f',
        isAvailable: brandForm.isAvailable,
        isCollaborating: brandForm.isCollaborating,
        featured: brandForm.featured,
      });
      showToast(`Brand “${brandForm.name.trim()}” added.`);
    }
    setBrandForm(emptyBrandForm);
    setModal({ kind: 'closed' });
  };

  const onPromoSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!promoForm.title.trim()) return;
    const payload = {
      title: promoForm.title.trim(),
      kicker: promoForm.kicker.trim() || 'Demo campaign',
      description: promoForm.description.trim(),
      ctaLabel: promoForm.ctaLabel.trim() || 'Explore',
      ctaTo: promoForm.ctaTo.trim() || '/collections',
      image: promoForm.image,
      badge: promoForm.badge.trim() || undefined,
      visible: promoForm.visible,
    };
    if (modal.kind === 'edit-promotion') {
      updatePromotion(modal.promotion.id, payload);
      showToast(`Promotion “${payload.title}” updated.`);
    } else {
      const created = addPromotion(payload);
      showToast(`Promotion “${created.title}” added.`);
    }
    setModal({ kind: 'closed' });
  };

  const toggleCategory = (slug: string) => {
    setForm((current) => ({
      ...current,
      categories: current.categories.includes(slug)
        ? current.categories.filter((item) => item !== slug)
        : [...current.categories, slug],
    }));
  };

  const setField = (key: keyof ProductForm, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateVariant = (index: number, patch: Partial<ColourVariant>) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) => (i === index ? { ...variant, ...patch } : variant)),
    }));
  };

  const addVariant = () => {
    setForm((current) => ({
      ...current,
      variants: [...current.variants, { name: `Colourway ${current.variants.length + 1}`, swatch: '#c9b696', images: [form.image] }],
    }));
  };

  const removeVariant = (index: number) => {
    setForm((current) => ({ ...current, variants: current.variants.filter((_, i) => i !== index) }));
  };

  const addVariantImage = (index: number, image: string) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) =>
        i === index && !variant.images.includes(image) ? { ...variant, images: [...variant.images, image] } : variant,
      ),
    }));
  };

  const removeVariantImage = (index: number, image: string) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) =>
        i === index ? { ...variant, images: variant.images.filter((img) => img !== image) } : variant,
      ),
    }));
  };

  const setVariantImage = (index: number, imageIndex: number, image: string) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) =>
        i === index
          ? { ...variant, images: variant.images.map((img, j) => (j === imageIndex ? image : img)) }
          : variant,
      ),
    }));
  };

  const SIDEBAR_TABS: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'products', label: `Products (${products.length})` },
    { id: 'categories', label: `Categories (${categories.length})` },
    { id: 'brands', label: `Brands (${brands.length})` },
    { id: 'promotions', label: `Promotions (${promotions.length})` },
    { id: 'announcements', label: `Announcements (${announcements.length})` },
  ];

  const categoryDistribution = useMemo(() => {
    const max = Math.max(1, ...categories.map((c) => products.filter((prod) => prod.categories.includes(c.slug)).length));
    return categories.map((category) => ({
      category,
      count: products.filter((prod) => prod.categories.includes(category.slug)).length,
      pct: Math.round((products.filter((prod) => prod.categories.includes(category.slug)).length / max) * 100),
    })).sort((a, b) => b.count - a.count);
  }, [categories, products]);

  const recentProducts = useMemo(() => products.slice(0, 5), [products]);

  const modalOpen = modal.kind !== 'closed';

  return (
    <main className="admin-shell">
      <div className="admin-wrap">
        <div className="admin-banner" role="note">
          <Info size={17} strokeWidth={1.7} aria-hidden="true" style={{ flex: 'none', color: 'var(--accent-pale)' }} />
          <span>
            <strong>Admin demo — prototype.</strong> Demonstration data only, stored in this
            browser. No login, no database, no live changes. Edits appear instantly in the{' '}
            <Link to="/collections" style={{ color: 'var(--accent-pale)', textDecoration: 'underline' }}>public catalogue</Link>.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap', marginBottom: 24 }}>
          <div>
            <p className="eyebrow">SLEEK · Demo workspace</p>
            <h1 className="display" style={{ fontSize: 'clamp(38px, 4.5vw, 62px)', marginTop: 10 }}>
              Catalogue <em>studio</em>
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                resetDemoData();
                showToast('Demo data reset to the original sample catalogue.');
              }}
            >
              <RotateCcw size={13} strokeWidth={1.8} /> Reset demo data
            </button>
            <button type="button" className="btn btn--primary btn--sm" onClick={openAddProduct}>
              <Plus size={14} strokeWidth={1.9} /> Add product
            </button>
          </div>
        </div>

        <div className="admin-stats" aria-label="Catalogue summary">
          <motion.div className="admin-stat" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <span className="admin-stat__label"><LayoutGrid size={13} strokeWidth={1.8} /> Products</span>
            <p className="admin-stat__value">{products.length}</p>
            <p className="admin-stat__note">Demo styles in the catalogue</p>
          </motion.div>
          <motion.div className="admin-stat" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}>
            <span className="admin-stat__label"><Tags size={13} strokeWidth={1.8} /> Categories</span>
            <p className="admin-stat__value">{categories.length}</p>
            <p className="admin-stat__note">{categories.filter((c) => c.group === 'footwear').length} footwear · {categories.filter((c) => c.group === 'bags').length} bags</p>
          </motion.div>
          <motion.div className="admin-stat" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}>
            <span className="admin-stat__label"><Star size={13} strokeWidth={1.8} /> Featured · New</span>
            <p className="admin-stat__value">{featuredCount} · {newCount}</p>
            <p className="admin-stat__note">Flagged in the demo catalogue</p>
          </motion.div>
          <motion.div className="admin-stat" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.21, ease: [0.22, 1, 0.36, 1] }}>
            <span className="admin-stat__label"><Sparkles size={13} strokeWidth={1.8} /> Avg. sample price</span>
            <p className="admin-stat__value" style={{ fontSize: 'clamp(26px, 2.6vw, 40px)' }}>{formatINR(avgPrice)}</p>
            <p className="admin-stat__note">Across {brands.length} demo brands</p>
          </motion.div>
        </div>

        <div className="admin-layout">
          <aside className="admin-sidebar" aria-label="Admin navigation">
            <p className="admin-sidebar__title">SLEEK</p>
            <p className="admin-sidebar__sub">Admin demo · Prototype</p>
            <nav className="admin-sidebar__nav" aria-label="Admin sections">
            {SIDEBAR_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={tab === item.id ? 'is-active' : ''}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
            ))}
            </nav>
            <div className="admin-sidebar__note">
              Demo workspace only. Changes are stored in this browser and reflected on the public site for this session.
            </div>
            <div className="admin-sidebar__note" style={{ marginTop: 12, borderTop: 0, paddingTop: 0 }}>
              <Link to="/" style={{ color: 'var(--accent-pale)', textDecoration: 'underline' }}>← Back to storefront</Link>
            </div>
          </aside>
          <div className="admin-main">
            <div className="admin-topbar">
              <div>
                <p className="eyebrow">{SIDEBAR_TABS.find((item) => item.id === tab)?.label}</p>
                <h2 className="display" style={{ fontSize: 'clamp(26px, 2.6vw, 36px)', marginTop: 6 }}>
                  {tab === 'overview' ? 'Dashboard overview' : tab === 'products' ? 'Product management' : tab === 'categories' ? 'Category management' : tab === 'brands' ? 'Brand management' : tab === 'announcements' ? 'Announcement messages' : 'Promotional content'}
                </h2>
              </div>
              <div className="admin-topbar__actions">
                <span className="admin-avatar" title="Demo profile placeholder — no real account">
                  <span className="admin-avatar__chip" aria-hidden="true">S</span>
                  Demo admin
                </span>
                <button type="button" className="admin-icon-btn" aria-label="Demo notifications (placeholder)" onClick={() => showToast('Notifications are a visual placeholder in this demo.')}>
                  <Info size={15} strokeWidth={1.7} />
                </button>
              </div>
            </div>

        {tab === 'overview' && (
          <>
            <div className="admin-cards" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 14 }}>
              <div className="admin-card">
                <h3>Product distribution by category</h3>
                <div className="admin-distribution">
                  {categoryDistribution.map(({ category, count, pct }) => (
                    <div className="admin-distribution__row" key={category.slug}>
                      <span>{category.name}</span>
                      <span className="admin-distribution__track"><span className="admin-distribution__fill" style={{ width: `${pct}%`, display: 'block' }} /></span>
                      <span style={{ textAlign: 'right', color: 'var(--muted)' }}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-card">
                <h3>Recently added (demo)</h3>
                {recentProducts.map((product) => (
                  <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderBottom: '1px solid var(--line)' }}>
                    <span><strong>{product.name}</strong><br /><small style={{ color: 'var(--muted)' }}>{product.brand} · {product.id}</small></span>
                    <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatINR(product.price)}</span>
                  </div>
                ))}
                <div className="admin-card__row">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setTab('products')}>Manage products</button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setTab('promotions')}>Promotions ({promotions.filter((promo) => promo.visible).length} visible)</button>
                </div>
              </div>
            </div>
            <p className="demo-tag">Metrics derived from live demo data — add or edit a product and this overview updates instantly.</p>
          </>
        )}

        {tab === 'products' && (
          <>
            <div className="admin-toolbar">
              <div className="filter-search">
                <Search size={15} strokeWidth={1.7} aria-hidden="true" style={{ color: 'var(--muted)', flex: 'none' }} />
                <label className="sr-only" htmlFor="admin-search">Search demo products</label>
                <input
                  id="admin-search"
                  type="search"
                  value={query}
                  placeholder="Search name, brand or reference…"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <button type="button" className="btn btn--dark btn--sm" onClick={openAddProduct}>
                <Plus size={14} strokeWidth={1.9} /> Add product
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="admin-empty">
                <p>No demo products match “{query}”. Try another search or reset the demo data.</p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Brand</th>
                      <th>Price (sample)</th>
                      <th>Featured</th>
                      <th>New</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {filteredProducts.map((product) => (
                        <motion.tr
                          key={product.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <td>
                            <div className="admin-prod">
                              <img src={product.images[0]} alt="" width={52} height={64} loading="lazy" decoding="async" />
                              <div>
                                <p className="admin-prod__name">{product.name}</p>
                                <p className="admin-prod__sub">{product.colour} · {product.id}</p>
                              </div>
                            </div>
                          </td>
                          <td>{product.brand}</td>
                          <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{formatINR(product.price)}</td>
                          <td>
                            <button
                              type="button"
                              className={`admin-toggle${product.featured ? ' is-on' : ''}`}
                              role="switch"
                              aria-checked={product.featured}
                              aria-label={`Featured ${product.name}`}
                              onClick={() => updateProduct(product.id, { featured: !product.featured })}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`admin-toggle${product.newArrival ? ' is-on' : ''}`}
                              role="switch"
                              aria-checked={product.newArrival}
                              aria-label={`New arrival ${product.name}`}
                              onClick={() => updateProduct(product.id, { newArrival: !product.newArrival })}
                            />
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 7 }}>
                              <button
                                type="button"
                                className="admin-icon-btn"
                                aria-label={`Preview ${product.name}`}
                                onClick={() => openQuickView(product.slug)}
                              >
                                <Eye size={15} strokeWidth={1.7} />
                              </button>
                              <button
                                type="button"
                                className="admin-icon-btn"
                                aria-label={`Edit ${product.name}`}
                                onClick={() => openEditProduct(product)}
                              >
                                <Pencil size={15} strokeWidth={1.7} />
                              </button>
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--danger"
                                aria-label={`Delete ${product.name}`}
                                onClick={() => setModal({ kind: 'delete-product', product })}
                              >
                                <Trash2 size={15} strokeWidth={1.7} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}
            <p className="demo-tag" style={{ marginTop: 14 }}>
              Toggles update the public catalogue instantly — this is still demo data only.
            </p>
          </>
        )}

        {tab === 'categories' && (
          <>
            <div className="admin-toolbar">
              <p style={{ fontSize: 13, color: 'var(--muted)', flex: 1 }}>
                Categories drive the homepage rail, mega-menu and catalogue filters.
              </p>
              <button
                type="button"
                className="btn btn--dark btn--sm"
                onClick={() => {
                  setCatForm({ name: '', short: '', description: '', group: 'footwear', image: DEMO_IMAGES[0] });
                  setModal({ kind: 'add-category' });
                }}
              >
                <Plus size={14} strokeWidth={1.9} /> Add category
              </button>
            </div>
            <div className="admin-cards">
              {categories.map((category) => (
                <motion.article
                  className="admin-card"
                  key={category.slug}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <img src={category.image} alt="" width={520} height={300} loading="lazy" decoding="async" />
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <p className="demo-tag">/{category.slug} · {category.group}</p>
                  <div className="admin-card__row">
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => {
                        setCatForm({
                          name: category.name,
                          short: category.short,
                          description: category.description,
                          group: category.group,
                          image: category.image,
                        });
                        setModal({ kind: 'edit-category', category });
                      }}
                    >
                      <Pencil size={13} strokeWidth={1.8} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setModal({ kind: 'delete-category', category })}
                    >
                      <Trash2 size={13} strokeWidth={1.8} /> Delete
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}

        {tab === 'brands' && (
          <>
            <div className="admin-toolbar">
              <p style={{ fontSize: 13, color: 'var(--muted)', flex: 1 }}>
                Brands Available at SLEEK (demo). Collaboration is shown only when verified — keep it off until the client confirms a partnership.
              </p>
              <button
                type="button"
                className="btn btn--dark btn--sm"
                onClick={() => {
                  setBrandForm(emptyBrandForm);
                  setModal({ kind: 'add-brand' });
                }}
              >
                <Plus size={14} strokeWidth={1.9} /> Add brand
              </button>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table" style={{ minWidth: 520 }}>
                <thead>
                  <tr><th>Brand</th><th>Note</th><th>Classification</th><th>Products</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {brands.map((brand) => (
                    <tr key={brand.name}>
                      <td>
                        <div className="admin-prod">
                          <img className="brand-thumb" src={brand.logo} alt="" width={76} height={36} loading="lazy" decoding="async" />
                          <span className="admin-prod__name">{brand.name}</span>
                        </div>
                      </td>
                      <td>{brand.note}</td>
                      <td>
                        <span className="demo-tag">{brand.isAvailable ? 'Available at SLEEK' : 'Not listed'}</span>
                        {brand.isCollaborating && <span className="badge badge--accent" style={{ marginLeft: 8 }}>Collaborating</span>}
                        {brand.featured && <span className="badge badge--dark" style={{ marginLeft: 8 }}>Featured</span>}
                      </td>
                      <td>{products.filter((p) => p.brand === brand.name).length}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 7 }}>
                          <button
                            type="button"
                            className="admin-icon-btn"
                            aria-label={`Edit brand ${brand.name}`}
                            onClick={() => {
                              setBrandForm({
                                name: brand.name, note: brand.note, description: brand.description,
                                logo: brand.logo, banner: brand.banner,
                                isAvailable: brand.isAvailable, isCollaborating: brand.isCollaborating, featured: brand.featured,
                              });
                              setModal({ kind: 'edit-brand', name: brand.name });
                            }}
                          >
                            <Pencil size={15} strokeWidth={1.7} />
                          </button>
                          <button
                            type="button"
                            className="admin-icon-btn admin-icon-btn--danger"
                            aria-label={`Delete brand ${brand.name}`}
                            onClick={() => setModal({ kind: 'delete-brand', name: brand.name })}
                          >
                            <Trash2 size={15} strokeWidth={1.7} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'promotions' && (
          <>
            <div className="admin-toolbar">
              <p style={{ fontSize: 13, color: 'var(--muted)', flex: 1 }}>
                Promotional banners appear on the homepage offers section and the <Link to="/offers" style={{ textDecoration: 'underline' }}>Offers page</Link>. Hidden banners stay out of public views.
              </p>
              <button
                type="button"
                className="btn btn--dark btn--sm"
                onClick={() => {
                  setPromoForm({ title: '', kicker: 'Demo campaign', description: '', ctaLabel: 'Explore', ctaTo: '/collections', image: DEMO_IMAGES[0], badge: '', visible: true });
                  setModal({ kind: 'add-promotion' });
                }}
              >
                <Plus size={14} strokeWidth={1.9} /> Add promotion
              </button>
            </div>
            {promotions.length === 0 ? (
              <div className="admin-empty"><p>No promotional banners yet. Add one to rehearse the offers page.</p></div>
            ) : (
              <div className="admin-cards">
                {promotions.map((promotion) => (
                  <motion.article className="admin-card" key={promotion.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                    <img src={promotion.image} alt="" width={520} height={300} loading="lazy" decoding="async" />
                    <h3>{promotion.title}</h3>
                    <p>{promotion.description}</p>
                    <p className="demo-tag">{promotion.kicker} · CTA “{promotion.ctaLabel}” → {promotion.ctaTo}{promotion.badge ? ` · ${promotion.badge}` : ''}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>VISIBLE</span>
                      <button
                        type="button"
                        className={`admin-toggle${promotion.visible ? ' is-on' : ''}`}
                        role="switch"
                        aria-checked={promotion.visible}
                        aria-label={`Visible ${promotion.title}`}
                        onClick={() => updatePromotion(promotion.id, { visible: !promotion.visible })}
                      />
                    </div>
                    <div className="admin-card__row">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          setPromoForm({
                            title: promotion.title,
                            kicker: promotion.kicker,
                            description: promotion.description,
                            ctaLabel: promotion.ctaLabel,
                            ctaTo: promotion.ctaTo,
                            image: promotion.image,
                            badge: promotion.badge ?? '',
                            visible: promotion.visible,
                          });
                          setModal({ kind: 'edit-promotion', promotion });
                        }}
                      >
                        <Pencil size={13} strokeWidth={1.8} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setModal({ kind: 'delete-promotion', promotion })}
                      >
                        <Trash2 size={13} strokeWidth={1.8} /> Delete
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'announcements' && (
          <>
            <div className="admin-toolbar">
              <p style={{ fontSize: 13, color: 'var(--muted)', flex: 1 }}>
                Rotating messages in the slim bar above the header. Keep copy factual — no fabricated discounts. Changes preview live on the public site.
              </p>
              <button
                type="button"
                className="btn btn--dark btn--sm"
                onClick={() =>
                  setAnnouncements([...announcements, { id: `ann-${Date.now().toString(36)}`, text: 'New announcement — edit me', ctaLabel: 'Explore', ctaTo: '/collections' }])
                }
              >
                <Plus size={14} strokeWidth={1.9} /> Add message
              </button>
            </div>

            <div className="announce-preview" aria-label="Live announcement preview">
              <span className="announce-bar__badge">SLEEK</span>
              <span>{announcements[0]?.text ?? 'No announcements yet'}</span>
              {announcements[0]?.ctaLabel && <span className="announce-preview__cta">{announcements[0].ctaLabel}</span>}
            </div>

            <div className="admin-cards">
              {announcements.map((message, index) => (
                <motion.article className="admin-card" key={message.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                  <p className="demo-tag">Message {index + 1} · rotates every 4s</p>
                  <div className="admin-field">
                    <label htmlFor={`ann-text-${message.id}`}>Message text</label>
                    <textarea
                      id={`ann-text-${message.id}`}
                      value={message.text}
                      onChange={(e) => setAnnouncements(announcements.map((m) => (m.id === message.id ? { ...m, text: e.target.value } : m)))}
                    />
                  </div>
                  <div className="admin-form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="admin-field">
                      <label htmlFor={`ann-cta-${message.id}`}>CTA label</label>
                      <input
                        id={`ann-cta-${message.id}`}
                        value={message.ctaLabel ?? ''}
                        onChange={(e) => setAnnouncements(announcements.map((m) => (m.id === message.id ? { ...m, ctaLabel: e.target.value } : m)))}
                        placeholder="Explore"
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`ann-to-${message.id}`}>CTA destination</label>
                      <input
                        id={`ann-to-${message.id}`}
                        value={message.ctaTo ?? ''}
                        onChange={(e) => setAnnouncements(announcements.map((m) => (m.id === message.id ? { ...m, ctaTo: e.target.value } : m)))}
                        placeholder="/collections"
                      />
                    </div>
                  </div>
                  <div className="admin-card__row">
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      aria-label={`Move ${message.text} up`}
                      disabled={index === 0}
                      onClick={() => {
                        const next = [...announcements];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        setAnnouncements(next);
                      }}
                    >
                      Move up
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      aria-label={`Delete announcement ${message.text}`}
                      disabled={announcements.length <= 1}
                      onClick={() => {
                        setAnnouncements(announcements.filter((m) => m.id !== message.id));
                        showToast('Announcement removed.');
                      }}
                    >
                      <Trash2 size={13} strokeWidth={1.8} /> Delete
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
            {announcements.length === 0 && (
              <div className="admin-empty"><p>No announcement messages. Add one to restore the rotating bar.</p></div>
            )}
          </>
        )}
          </div>
        </div>
      </div>

      {/* ---------------- Modals (Motion) ---------------- */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="admin-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setModal({ kind: 'closed' })}
            role="presentation"
          >
            <motion.div
              className="admin-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Admin dialog"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              {(modal.kind === 'add-product' || modal.kind === 'edit-product') && (
                <form onSubmit={onProductSubmit}>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Demo product</p>
                      <h2>{modal.kind === 'edit-product' ? 'Edit product' : 'Add product'}</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <div className="admin-form-grid">
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ap-name">Product name *</label>
                        <input id="ap-name" required value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="e.g. Meridian Court Low" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ap-brand">Demo brand</label>
                        <select id="ap-brand" value={form.brand} onChange={(e) => setField('brand', e.target.value)}>
                          {brands.map((b) => <option key={b.name} value={b.name}>{b.name}</option>)}
                          {form.brand && !brands.some((b) => b.name === form.brand) && (
                            <option value={form.brand}>{form.brand}</option>
                          )}
                        </select>
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ap-price">Sample price (₹) *</label>
                        <input id="ap-price" required type="number" min={0} step={1} value={form.price} onChange={(e) => setField('price', e.target.value)} placeholder="4890" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ap-compare">Compare-at price (optional)</label>
                        <input id="ap-compare" type="number" min={0} step={1} value={form.compareAtPrice} onChange={(e) => setField('compareAtPrice', e.target.value)} placeholder="5490" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ap-colour">Demo colour</label>
                        <input id="ap-colour" value={form.colour} onChange={(e) => setField('colour', e.target.value)} placeholder="Bone / Gum" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ap-material">Material (demo info)</label>
                        <input id="ap-material" value={form.material} onChange={(e) => setField('material', e.target.value)} placeholder="Leather-look upper…" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ap-sizes">Demo sizes</label>
                        <input id="ap-sizes" value={form.sizes} onChange={(e) => setField('sizes', e.target.value)} />
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ap-desc">Description</label>
                        <textarea id="ap-desc" value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="A short, honest demo description…" />
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ap-details">Details (one per line)</label>
                        <textarea id="ap-details" value={form.details} onChange={(e) => setField('details', e.target.value)} placeholder={"Low-top silhouette\nPadded collar"} />
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ap-image">Demo image</label>
                        <select id="ap-image" value={form.image} onChange={(e) => setField('image', e.target.value)}>
                          {DEMO_IMAGES.map((img) => (
                            <option key={img} value={img}>{img.replace('/images/', '')}</option>
                          ))}
                          {modal.kind === 'edit-product' && !DEMO_IMAGES.includes(form.image) && (
                            <option value={form.image}>{form.image.replace('/images/', '')}</option>
                          )}
                        </select>
                        <img
                          src={form.image}
                          alt="Selected demo image preview"
                          width={640}
                          height={200}
                          style={{ width: '100%', height: 170, objectFit: 'cover', background: 'var(--cream)', marginTop: 4 }}
                        />
                      </div>
                      <div className="admin-field admin-field--full" style={{ gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                          <label style={{ margin: 0 }}>Colour variants &amp; imagery</label>
                          <button type="button" className="btn btn--ghost btn--sm" onClick={addVariant}>
                            <Plus size={13} strokeWidth={1.9} /> Add colourway
                          </button>
                        </div>
                        <p className="demo-tag">
                          Each colourway has its own gallery. The PDP swatches and thumbnails update instantly when you save.
                        </p>
                        {form.variants.length === 0 && (
                          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                            No colourways yet — add one to give this product selectable colours on its detail page.
                          </p>
                        )}
                        {form.variants.map((variant, variantIndex) => (
                          <div
                            key={variantIndex}
                            style={{ border: '1px solid var(--line)', background: 'var(--white)', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}
                          >
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                              <label className="sr-only" htmlFor={`ap-variant-name-${variantIndex}`}>Colourway name</label>
                              <input
                                id={`ap-variant-name-${variantIndex}`}
                                value={variant.name}
                                onChange={(e) => updateVariant(variantIndex, { name: e.target.value })}
                                placeholder="e.g. Bone / Gum"
                                style={{ flex: '1 1 160px', border: '1px solid var(--line-strong)', padding: '9px 11px', font: 'inherit', fontSize: 13 }}
                              />
                              <label className="sr-only" htmlFor={`ap-variant-swatch-${variantIndex}`}>Swatch colour</label>
                              <input
                                id={`ap-variant-swatch-${variantIndex}`}
                                type="color"
                                value={/^#[0-9a-f]{6}$/i.test(variant.swatch) ? variant.swatch : '#c9b696'}
                                onChange={(e) => updateVariant(variantIndex, { swatch: e.target.value })}
                                style={{ width: 42, height: 36, border: '1px solid var(--line-strong)', padding: 2, background: 'var(--white)', cursor: 'pointer' }}
                              />
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--danger"
                                aria-label={`Remove colourway ${variant.name}`}
                                onClick={() => removeVariant(variantIndex)}
                              >
                                <Trash2 size={14} strokeWidth={1.7} />
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                              {variant.images.map((image, imageIndex) => (
                                <div key={`${image}-${imageIndex}`} style={{ width: 128 }}>
                                  <img
                                    src={image}
                                    alt={`${variant.name} image ${imageIndex + 1}`}
                                    width={256}
                                    height={180}
                                    loading="lazy"
                                    decoding="async"
                                    style={{ width: 128, height: 92, objectFit: 'cover', background: 'var(--cream)', display: 'block' }}
                                  />
                                  <select
                                    aria-label={`Replace ${variant.name} image ${imageIndex + 1}`}
                                    value={image}
                                    onChange={(e) => setVariantImage(variantIndex, imageIndex, e.target.value)}
                                    style={{ width: '100%', marginTop: 6, border: '1px solid var(--line)', padding: '5px 6px', fontSize: 11, background: 'var(--white)' }}
                                  >
                                    {DEMO_IMAGES.map((img) => (
                                      <option key={img} value={img}>{img.replace('/images/', '')}</option>
                                    ))}
                                    {!DEMO_IMAGES.includes(image) && <option value={image}>{image.replace('/images/', '')}</option>}
                                  </select>
                                  <button
                                    type="button"
                                    className="btn btn--ghost btn--sm btn--block"
                                    style={{ marginTop: 5 }}
                                    aria-label={`Remove ${variant.name} image ${imageIndex + 1}`}
                                    onClick={() => removeVariantImage(variantIndex, image)}
                                  >
                                    <Trash2 size={11} strokeWidth={1.8} /> Remove
                                  </button>
                                </div>
                              ))}
                              {variant.images.length === 0 && (
                                <p style={{ fontSize: 12.5, color: 'var(--muted)', alignSelf: 'center' }}>No images yet — add one below.</p>
                              )}
                            </div>
                            <select
                              aria-label={`Add image to ${variant.name}`}
                              defaultValue=""
                              onChange={(e) => {
                                if (e.target.value) addVariantImage(variantIndex, e.target.value);
                                e.target.value = '';
                              }}
                              style={{ border: '1px solid var(--line-strong)', padding: '9px 11px', fontSize: 13, background: 'var(--white)', maxWidth: 320 }}
                            >
                              <option value="">+ Add image to {variant.name}…</option>
                              {DEMO_IMAGES.map((img) => (
                                <option key={img} value={img}>{img.replace('/images/', '')}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ap-size-list">Available sizes (comma-separated, shown on PDP)</label>
                        <input
                          id="ap-size-list"
                          value={form.sizeList.join(', ')}
                          onChange={(e) => setField('sizeList' as never, e.target.value.split(',').map((s) => s.trim()).filter(Boolean) as never)}
                          placeholder="UK 6, UK 7, UK 8"
                        />
                      </div>
                      <div className="admin-field admin-field--full" style={{ gap: 10 }}>
                        <label>Categories</label>
                        <div className="admin-cat-pick">
                          {categories.map((category) => (
                            <button
                              key={category.slug}
                              type="button"
                              className={form.categories.includes(category.slug) ? 'is-active' : ''}
                              aria-pressed={form.categories.includes(category.slug)}
                              onClick={() => toggleCategory(category.slug)}
                            >
                              {category.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="admin-checks">
                        <label className="admin-check">
                          <input type="checkbox" checked={form.featured} onChange={(e) => setField('featured', e.target.checked)} />
                          Featured product
                        </label>
                        <label className="admin-check">
                          <input type="checkbox" checked={form.newArrival} onChange={(e) => setField('newArrival', e.target.checked)} />
                          New arrival
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Cancel</button>
                    <button type="submit" className="btn btn--primary btn--sm">
                      {modal.kind === 'edit-product' ? 'Save changes' : 'Add product'}
                    </button>
                  </div>
                </form>
              )}

              {(modal.kind === 'add-category' || modal.kind === 'edit-category') && (
                <form onSubmit={onCategorySubmit}>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Demo category</p>
                      <h2>{modal.kind === 'edit-category' ? 'Edit category' : 'Add category'}</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label htmlFor="ac-name">Name *</label>
                        <input id="ac-name" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="e.g. Trail Runners" />
                        <p className="demo-tag">Slug preview: /{slugify(catForm.name || 'category')}</p>
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ac-group">Group</label>
                        <select id="ac-group" value={catForm.group} onChange={(e) => setCatForm({ ...catForm, group: e.target.value as Category['group'] })}>
                          <option value="footwear">Footwear</option>
                          <option value="bags">Bags &amp; Luggage</option>
                        </select>
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ac-short">Short line</label>
                        <input id="ac-short" value={catForm.short} onChange={(e) => setCatForm({ ...catForm, short: e.target.value })} placeholder="One-line promise…" />
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ac-desc">Description</label>
                        <textarea id="ac-desc" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ac-image">Demo image</label>
                        <select id="ac-image" value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}>
                          {DEMO_IMAGES.map((img) => (
                            <option key={img} value={img}>{img.replace('/images/', '')}</option>
                          ))}
                          {!DEMO_IMAGES.includes(catForm.image) && <option value={catForm.image}>{catForm.image.replace('/images/', '')}</option>}
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Cancel</button>
                    <button type="submit" className="btn btn--primary btn--sm">
                      {modal.kind === 'edit-category' ? 'Save changes' : 'Add category'}
                    </button>
                  </div>
                </form>
              )}

              {(modal.kind === 'add-brand' || modal.kind === 'edit-brand') && (
                <form onSubmit={onBrandSubmit}>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Demo brand</p>
                      <h2>{modal.kind === 'edit-brand' ? 'Edit brand' : 'Add brand'}</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label htmlFor="ab-name">Brand name *</label>
                        <input id="ab-name" required value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} placeholder="Demo brand name" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ab-note">Note</label>
                        <input id="ab-note" value={brandForm.note} onChange={(e) => setBrandForm({ ...brandForm, note: e.target.value })} placeholder="Everyday footwear…" />
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="ab-desc">Description</label>
                        <textarea id="ab-desc" value={brandForm.description} onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })} placeholder="Short, accurate brand introduction…" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ab-logo">Brand logo</label>
                        <select id="ab-logo" value={brandForm.logo} onChange={(e) => setBrandForm({ ...brandForm, logo: e.target.value })}>
                          {['nike','puma','crocs','adidas','reebok','skechers','new-balance','asics','fila','converse','campus','woodland','bata'].map((slug) => (
                            <option key={slug} value={`/images/brands/${slug}.svg`}>{slug}.svg (demo wordmark)</option>
                          ))}
                          {!brandForm.logo.includes('/images/brands/') && <option value={brandForm.logo}>{brandForm.logo}</option>}
                        </select>
                        <img src={brandForm.logo} alt="Brand logo preview" width={320} height={96} style={{ width: '100%', height: 64, objectFit: 'contain', background: 'var(--white)', border: '1px solid var(--line)' }} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="ab-banner">Brand banner image</label>
                        <select id="ab-banner" value={brandForm.banner} onChange={(e) => setBrandForm({ ...brandForm, banner: e.target.value })}>
                          {DEMO_IMAGES.map((img) => (<option key={img} value={img}>{img.replace('/images/', '')}</option>))}
                          {!DEMO_IMAGES.includes(brandForm.banner) && <option value={brandForm.banner}>{brandForm.banner.replace('/images/', '')}</option>}
                        </select>
                      </div>
                      <div className="admin-checks">
                        <label className="admin-check"><input type="checkbox" checked={brandForm.isAvailable} onChange={(e) => setBrandForm({ ...brandForm, isAvailable: e.target.checked })} /> Available at SLEEK</label>
                        <label className="admin-check"><input type="checkbox" checked={brandForm.isCollaborating} onChange={(e) => setBrandForm({ ...brandForm, isCollaborating: e.target.checked })} /> Collaborating (verified only)</label>
                        <label className="admin-check"><input type="checkbox" checked={brandForm.featured} onChange={(e) => setBrandForm({ ...brandForm, featured: e.target.checked })} /> Featured brand</label>
                      </div>
                    </div>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Cancel</button>
                    <button type="submit" className="btn btn--primary btn--sm">{modal.kind === 'edit-brand' ? 'Save changes' : 'Add brand'}</button>
                  </div>
                </form>
              )}

              {modal.kind === 'delete-product' && (
                <>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Confirm delete</p>
                      <h2>Delete this demo product?</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <p style={{ lineHeight: 1.7, color: 'var(--muted)' }}>
                      “{modal.product.name}” ({modal.product.id}) will be removed from this demo
                      catalogue. You can restore everything with “Reset demo data”.
                    </p>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Keep product</button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => {
                        deleteProduct(modal.product.id);
                        showToast(`“${modal.product.name}” deleted from the demo.`);
                        setModal({ kind: 'closed' });
                      }}
                    >
                      <Trash2 size={13} strokeWidth={1.8} /> Delete product
                    </button>
                  </div>
                </>
              )}

              {modal.kind === 'delete-category' && (
                <>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Confirm delete</p>
                      <h2>Delete category?</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <p style={{ lineHeight: 1.7, color: 'var(--muted)' }}>
                      Delete “{modal.category.name}” (/{modal.category.slug})? If products still use
                      it, the demo will refuse and explain why.
                    </p>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Keep category</button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => {
                        const error = deleteCategory(modal.category.slug);
                        if (error) showToast(error);
                        else showToast(`Category “${modal.category.name}” deleted.`);
                        setModal({ kind: 'closed' });
                      }}
                    >
                      <Trash2 size={13} strokeWidth={1.8} /> Delete category
                    </button>
                  </div>
                </>
              )}

              {modal.kind === 'delete-brand' && (
                <>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Confirm delete</p>
                      <h2>Delete brand?</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <p style={{ lineHeight: 1.7, color: 'var(--muted)' }}>
                      Delete “{modal.name}”? If products still use this brand, the demo will refuse
                      and explain why.
                    </p>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Keep brand</button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => {
                        const error = deleteBrand(modal.name);
                        if (error) showToast(error);
                        else showToast(`Brand “${modal.name}” deleted.`);
                        setModal({ kind: 'closed' });
                      }}
                    >
                      <Trash2 size={13} strokeWidth={1.8} /> Delete brand
                    </button>
                  </div>
                </>
              )}

              {(modal.kind === 'add-promotion' || modal.kind === 'edit-promotion') && (
                <form onSubmit={onPromoSubmit}>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Demo promotion</p>
                      <h2>{modal.kind === 'edit-promotion' ? 'Edit promotion' : 'Add promotion'}</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label htmlFor="pr-title">Title *</label>
                        <input id="pr-title" required value={promoForm.title} onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })} placeholder="e.g. The Season Edit" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="pr-kicker">Kicker</label>
                        <input id="pr-kicker" value={promoForm.kicker} onChange={(e) => setPromoForm({ ...promoForm, kicker: e.target.value })} />
                      </div>
                      <div className="admin-field admin-field--full">
                        <label htmlFor="pr-desc">Description</label>
                        <textarea id="pr-desc" value={promoForm.description} onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="pr-cta-label">CTA label</label>
                        <input id="pr-cta-label" value={promoForm.ctaLabel} onChange={(e) => setPromoForm({ ...promoForm, ctaLabel: e.target.value })} />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="pr-cta-to">CTA destination</label>
                        <input id="pr-cta-to" value={promoForm.ctaTo} onChange={(e) => setPromoForm({ ...promoForm, ctaTo: e.target.value })} placeholder="/collections" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="pr-badge">Badge (optional, e.g. 20% off — sample)</label>
                        <input id="pr-badge" value={promoForm.badge} onChange={(e) => setPromoForm({ ...promoForm, badge: e.target.value })} placeholder="20% off — sample" />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="pr-image">Demo image</label>
                        <select id="pr-image" value={promoForm.image} onChange={(e) => setPromoForm({ ...promoForm, image: e.target.value })}>
                          {DEMO_IMAGES.map((img) => (
                            <option key={img} value={img}>{img.replace('/images/', '')}</option>
                          ))}
                          {!DEMO_IMAGES.includes(promoForm.image) && <option value={promoForm.image}>{promoForm.image.replace('/images/', '')}</option>}
                        </select>
                      </div>
                      <div className="admin-checks">
                        <label className="admin-check">
                          <input type="checkbox" checked={promoForm.visible} onChange={(e) => setPromoForm({ ...promoForm, visible: e.target.checked })} />
                          Visible on public site
                        </label>
                      </div>
                      <div className="admin-field admin-field--full">
                        <img src={promoForm.image} alt="Selected promotion image preview" width={640} height={200} style={{ width: '100%', height: 170, objectFit: 'cover', background: 'var(--cream)' }} />
                      </div>
                    </div>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Cancel</button>
                    <button type="submit" className="btn btn--primary btn--sm">{modal.kind === 'edit-promotion' ? 'Save changes' : 'Add promotion'}</button>
                  </div>
                </form>
              )}

              {modal.kind === 'delete-promotion' && (
                <>
                  <div className="admin-modal__head">
                    <div>
                      <p className="eyebrow">Confirm delete</p>
                      <h2>Delete this promotion?</h2>
                    </div>
                    <button type="button" className="admin-icon-btn" onClick={() => setModal({ kind: 'closed' })} aria-label="Close">
                      <X size={17} strokeWidth={1.7} />
                    </button>
                  </div>
                  <div className="admin-modal__body" data-lenis-prevent>
                    <p style={{ lineHeight: 1.7, color: 'var(--muted)' }}>
                      “{modal.promotion.title}” will be removed from the demo. Restore everything with “Reset demo data”.
                    </p>
                  </div>
                  <div className="admin-modal__foot">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setModal({ kind: 'closed' })}>Keep promotion</button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => {
                        deletePromotion(modal.promotion.id);
                        showToast(`Promotion “${modal.promotion.title}” deleted.`);
                        setModal({ kind: 'closed' });
                      }}
                    >
                      <Trash2 size={13} strokeWidth={1.8} /> Delete promotion
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="admin-toast"
            role="status"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Check size={15} strokeWidth={2} aria-hidden="true" style={{ color: 'var(--accent-pale)', flex: 'none' }} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
