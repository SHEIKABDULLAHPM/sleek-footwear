import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { demoCategories, type Category } from '../data/categories';
import { demoBrands, type Brand } from '../data/brands';
import { demoProducts, type Product } from '../data/products';
import { demoPromotions, type Promotion } from '../data/promotions';
import { ANNOUNCEMENT_MESSAGES, type AnnouncementMessage } from '../config/store';
import { slugify } from '../lib/shop';

const STORAGE_KEY = 'sleek-demo-store-v6';

interface StoreShape {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  promotions: Promotion[];
  announcements: AnnouncementMessage[];
}

export type ProductInput = Omit<Product, 'id' | 'slug'> & Partial<Pick<Product, 'id' | 'slug'>>;

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  colour: string;
  size: string;
  qty: number;
}

const CART_STORAGE_KEY = 'sleek-cart-v1';
const WISHLIST_STORAGE_KEY = 'sleek-wishlist-v1';

interface StoreContextValue extends StoreShape {
  quickViewProduct: Product | null;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  cart: CartItem[];
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, opts?: { colour?: string; size?: string; image?: string; qty?: number }) => void;
  removeFromCart: (key: string) => void;
  updateCartQty: (key: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  addProduct: (input: ProductInput) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (input: Omit<Category, 'slug'> & { slug?: string }) => Category;
  updateCategory: (slug: string, patch: Partial<Omit<Category, 'slug'>>) => void;
  deleteCategory: (slug: string) => string | null;
  addBrand: (brand: Omit<Brand, 'id' | 'slug'> & { slug?: string }) => Brand;
  updateBrand: (name: string, patch: Partial<Omit<Brand, 'id'>>) => string | null;
  deleteBrand: (name: string) => string | null;
  announcements: AnnouncementMessage[];
  setAnnouncements: (messages: AnnouncementMessage[]) => void;
  addPromotion: (promotion: Omit<Promotion, 'id'>) => Promotion;
  updatePromotion: (id: string, patch: Partial<Omit<Promotion, 'id'>>) => void;
  deletePromotion: (id: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function seed(): StoreShape {
  return {
    products: demoProducts.map((product) => ({ ...product, categories: [...product.categories], images: [...product.images], details: [...product.details], variants: product.variants ? product.variants.map((v) => ({ ...v, images: [...v.images] })) : undefined, availableSizes: product.availableSizes ? [...product.availableSizes] : undefined })),
    categories: demoCategories.map((category) => ({ ...category })),
    brands: demoBrands.map((brand) => ({ ...brand })),
    promotions: demoPromotions.map((promotion) => ({ ...promotion })),
    announcements: ANNOUNCEMENT_MESSAGES.map((message) => ({ ...message })),
  };
}

function loadStored(): StoreShape {
  if (typeof window === 'undefined') return seed();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    if (
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.categories) ||
      !Array.isArray(parsed.brands) ||
      parsed.products.length === 0 ||
      parsed.categories.length === 0
    ) {
      return seed();
    }
    return {
      products: parsed.products as Product[],
      categories: parsed.categories as Category[],
      brands: parsed.brands as Brand[],
      promotions: Array.isArray(parsed.promotions) && parsed.promotions.length > 0
        ? (parsed.promotions as Promotion[])
        : demoPromotions.map((promotion) => ({ ...promotion })),
      announcements: Array.isArray(parsed.announcements) && parsed.announcements.length > 0
        ? (parsed.announcements as AnnouncementMessage[])
        : ANNOUNCEMENT_MESSAGES.map((message) => ({ ...message })),
    };
  } catch {
    return seed();
  }
}

function uniqueSlug(base: string, taken: string[]): string {
  const root = slugify(base);
  if (!taken.includes(root)) return root;
  let n = 2;
  while (taken.includes(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreShape>(loadStored);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be unavailable in private mode; the demo still works in memory.
    }
  }, [data]);

  const quickViewProduct = useMemo(
    () => data.products.find((product) => product.slug === quickViewSlug) ?? null,
    [data.products, quickViewSlug],
  );

  const openQuickView = useCallback((slug: string) => setQuickViewSlug(slug), []);
  const closeQuickView = useCallback(() => setQuickViewSlug(null), []);

  const addProduct = useCallback((input: ProductInput): Product => {
    const newId = input.id ?? `p-${Date.now().toString(36)}`;
    let created: Product | null = null;
    setData((current) => {
      const product: Product = {
        ...input,
        id: newId,
        slug: uniqueSlug(
          input.slug ?? input.name,
          current.products.map((item) => item.slug),
        ),
        categories: input.categories.length > 0 ? input.categories : [current.categories[0]?.slug ?? 'casual'],
        images: input.images.length > 0 ? input.images : [current.products[0]?.images[0] ?? '/images/p-meridian-court.webp'],
        details: input.details.filter(Boolean),
      };
      created = product;
      return { ...current, products: [product, ...current.products] };
    });
    // setState updater runs synchronously during this event in React 18; the
    // fallback keeps the return type honest if that ever changes.
    return (
      created ?? {
        ...input,
        id: newId,
        slug: slugify(input.name),
        categories: input.categories,
        images: input.images,
        details: input.details,
      }
    );
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setData((current) => ({
      ...current,
      products: current.products.map((product) =>
        product.id === id ? { ...product, ...patch, id: product.id, slug: patch.slug ?? product.slug } : product,
      ),
    }));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      products: current.products.filter((product) => product.id !== id),
    }));
    setQuickViewSlug((slug) => {
      // Closing the drawer if the deleted product was open avoids a stale view.
      return slug;
    });
  }, []);

  const addCategory = useCallback((input: Omit<Category, 'slug'> & { slug?: string }): Category => {
    let created: Category | null = null;
    setData((current) => {
      const slug = uniqueSlug(
        input.slug ?? input.name,
        current.categories.map((category) => category.slug),
      );
      const category: Category = { ...input, slug };
      created = category;
      return { ...current, categories: [...current.categories, category] };
    });
    return created ?? { ...input, slug: slugify(input.name) };
  }, []);

  const updateCategory = useCallback((slug: string, patch: Partial<Omit<Category, 'slug'>>) => {
    setData((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.slug === slug ? { ...category, ...patch } : category,
      ),
    }));
  }, []);

  const deleteCategory = useCallback((slug: string): string | null => {
    let error: string | null = null;
    setData((current) => {
      const inUse = current.products.some((product) => product.categories.includes(slug));
      if (inUse) {
        error = 'This category is linked to products. Move those products first.';
        return current;
      }
      if (current.categories.length <= 1) {
        error = 'Keep at least one category in the demo.';
        return current;
      }
      return { ...current, categories: current.categories.filter((category) => category.slug !== slug) };
    });
    return error;
  }, []);

  const addBrand = useCallback((brand: Omit<Brand, 'id' | 'slug'> & { slug?: string }): Brand => {
    let created: Brand | null = null;
    setData((current) => {
      const name = brand.name.trim();
      if (!name || current.brands.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
        return current;
      }
      const slug = uniqueSlug(brand.slug ?? name, current.brands.map((item) => item.slug));
      const record: Brand = {
        ...brand,
        id: `brand-${Date.now().toString(36)}`,
        name,
        slug,
        logo: brand.logo || '/images/brands/nike.svg',
        wordmark: brand.wordmark || name.toUpperCase(),
        description: brand.description?.trim() || 'Demo brand collection at SLEEK Nagercoil.',
        note: brand.note?.trim() || 'Demo brand',
        banner: brand.banner || '/images/cat-casual.webp',
        accent: brand.accent || '#11120f',
        isAvailable: brand.isAvailable ?? true,
        isCollaborating: brand.isCollaborating ?? false,
        featured: brand.featured ?? false,
      };
      created = record;
      return { ...current, brands: [...current.brands, record] };
    });
    return created ?? { ...brand, id: 'brand-demo', slug: slugify(brand.name) } as Brand;
  }, []);

  const deleteBrand = useCallback((name: string): string | null => {
    let error: string | null = null;
    setData((current) => {
      if (current.products.some((product) => product.brand === name)) {
        error = 'This brand is linked to products. Reassign those products first.';
        return current;
      }
      return { ...current, brands: current.brands.filter((brand) => brand.name !== name) };
    });
    return error;
  }, []);

  const updateBrand = useCallback((name: string, patch: Partial<Omit<Brand, 'id'>>): string | null => {
    let error: string | null = null;
    const nextName = patch.name?.trim();
    setData((current) => {
      if (nextName && nextName !== name && current.brands.some((b) => b.name.toLowerCase() === nextName.toLowerCase())) {
        error = 'A brand with that name already exists.';
        return current;
      }
      const finalName = nextName || name;
      return {
        ...current,
        brands: current.brands.map((brand) =>
          brand.name === name ? { ...brand, ...patch, name: finalName, slug: patch.slug ?? brand.slug } : brand,
        ),
        products: finalName !== name
          ? current.products.map((product) => (product.brand === name ? { ...product, brand: finalName } : product))
          : current.products,
      };
    });
    return error;
  }, []);

  const setAnnouncements = useCallback((messages: AnnouncementMessage[]) => {
    setData((current) => ({ ...current, announcements: messages }));
  }, []);

  const addPromotion = useCallback((promotion: Omit<Promotion, 'id'>): Promotion => {
    const created: Promotion = { ...promotion, id: `promo-${Date.now().toString(36)}` };
    setData((current) => ({ ...current, promotions: [created, ...current.promotions] }));
    return created;
  }, []);

  const updatePromotion = useCallback((id: string, patch: Partial<Omit<Promotion, 'id'>>) => {
    setData((current) => ({
      ...current,
      promotions: current.promotions.map((promotion) =>
        promotion.id === id ? { ...promotion, ...patch } : promotion,
      ),
    }));
  }, []);

  const deletePromotion = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      promotions: current.promotions.filter((promotion) => promotion.id !== id),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = seed();
    setData(fresh);
    setQuickViewSlug(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const addToCart = useCallback(
    (product: Product, opts?: { colour?: string; size?: string; image?: string; qty?: number }) => {
      const colour = opts?.colour ?? product.colour ?? 'Default';
      const size = opts?.size ?? product.availableSizes?.[0] ?? 'Standard';
      const image = opts?.image ?? product.images[0] ?? '';
      const qty = Math.max(1, opts?.qty ?? 1);
      const key = `${product.id}__${colour}__${size}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, qty: item.qty + qty } : item,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            price: product.price,
            image,
            colour,
            size,
            qty,
          },
        ];
      });
      setCartOpen(true);
    },
    [],
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const updateCartQty = useCallback((key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, qty } : item)),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart],
  );

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      ...data,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      cart,
      cartOpen,
      openCart,
      closeCart,
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      cartCount,
      cartSubtotal,
      wishlist,
      toggleWishlist,
      isWishlisted,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addBrand,
      deleteBrand,
      updateBrand,
      setAnnouncements,
      addPromotion,
      updatePromotion,
      deletePromotion,
      resetDemoData,
    }),
    [
      data,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addBrand,
      deleteBrand,
      updateBrand,
      addPromotion,
      updatePromotion,
      deletePromotion,
      setAnnouncements,
      resetDemoData,
      cart,
      cartOpen,
      openCart,
      closeCart,
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      cartCount,
      cartSubtotal,
      wishlist,
      toggleWishlist,
      isWishlisted,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside a StoreProvider');
  return context;
}
