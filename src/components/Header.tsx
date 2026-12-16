import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnnouncementBar } from './AnnouncementBar';
import { STORE } from '../config/store';
import { useStore } from '../context/StoreContext';
import { generalEnquiryUrl } from '../lib/shop';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';
import { SearchOverlay } from './SearchOverlay';

interface NavItem {
  label: string;
  to: string;
  category?: string;
  group?: string;
}

const categoryPath = (slug: string): string =>
  slug === 'bags' ? '/collections/bags-luggage' : `/collections/${slug}`;

// Top-level items only. Men / Women / Kids / Sports / Bags & Luggage live
// inside the Collections mega-menu (and the mobile drawer), per spec.
const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Offers', to: '/offers' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Visit Store', to: '/store' },
];

// Collections mega-menu structure: the five audience entries first, then the
// remaining styles, then Bags & Luggage, then Brands (spec §2).
const COLLECTION_HIGHLIGHTS: { label: string; to: string }[] = [
  { label: 'Men', to: '/collections/men' },
  { label: 'Women', to: '/collections/women' },
  { label: 'Kids', to: '/collections/kids' },
  { label: 'Sports', to: '/collections/sports' },
  { label: 'Bags & Luggage', to: '/collections/bags-luggage' },
];

export function Header() {
  const { categories, cartCount, openCart } = useStore();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const isHome = location.pathname === '/';
  const params = new URLSearchParams(location.search);

  useLockBodyScroll(drawerOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => drawerCloseRef.current?.focus(), 80);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      previous?.focus?.();
    };
  }, [drawerOpen]);

  const isItemActive = (item: NavItem): boolean => {
    if (item.to === '/') return location.pathname === '/';
    if (item.category) {
      return (
        (location.pathname === '/collections' && params.get('category') === item.category) ||
        location.pathname === `/collections/${item.category}`
      );
    }
    if (item.group) {
      return (
        (location.pathname === '/collections' && params.get('group') === item.group) ||
        location.pathname === '/collections/bags-luggage' ||
        ['backpacks', 'handbags', 'travel', 'luggage'].includes(location.pathname.split('/').pop() ?? '')
      );
    }
    if (item.to === '/store') return location.pathname === '/store' || location.pathname === '/visit';
    return location.pathname === item.to;
  };

  const collectionsActive = location.pathname.startsWith('/collections');

  const closeMenus = () => {
    setMegaOpen(false);
    setDrawerOpen(false);
  };

  const openSearch = () => {
    setMegaOpen(false);
    setDrawerOpen(false);
    setSearchOpen(true);
  };

  const solid = !isHome || scrolled;
  const whatsappUrl = generalEnquiryUrl();
  const onAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      {!onAdmin && <AnnouncementBar />}
    <header
      className={`site-header${solid ? ' site-header--solid' : ''}`}
      onMouseLeave={() => setMegaOpen(false)}
    >
      <div className="container site-header__inner">
        <Link
          to="/"
          className="brand"
          aria-label={`${STORE.brand} ${STORE.descriptor} — home`}
          onClick={closeMenus}
        >
          <span className="brand__word">{STORE.brand}</span>
          <span className="brand__sub" aria-hidden="true">
            Footwear &amp;
            <br />
            Luggage
          </span>
        </Link>

        <nav className="primary-nav" aria-label="Primary navigation">
          <Link
            to="/"
            className={`primary-nav__link${location.pathname === '/' ? ' is-active' : ''}`}
            aria-current={location.pathname === '/' ? 'page' : undefined}
            onClick={closeMenus}
          >
            Home
          </Link>

          <button
            type="button"
            className={`primary-nav__link${collectionsActive || megaOpen ? ' is-active' : ''}`}
            aria-expanded={megaOpen}
            aria-controls="mega-collections"
            onClick={() => setMegaOpen((value) => !value)}
            onMouseEnter={() => setMegaOpen(true)}
          >
            Collections
            <ChevronDown size={12} strokeWidth={1.8} />
          </button>

          {NAV_ITEMS.slice(1).map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`primary-nav__link${isItemActive(item) ? ' is-active' : ''}`}
              aria-current={isItemActive(item) ? 'page' : undefined}
              onClick={closeMenus}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Search the catalogue"
            onClick={openSearch}
          >
            <Search size={18} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--bag"
            aria-label={`Open shopping bag (${cartCount} items)`}
            onClick={openCart}
          >
            <ShoppingBag size={18} strokeWidth={1.6} />
            {cartCount > 0 && <span className="icon-btn__badge">{cartCount}</span>}
          </button>
          <a
            className="icon-btn icon-btn--wa"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Enquire on WhatsApp"
          >
            <MessageCircle size={16} strokeWidth={1.7} />
            <span>Enquire</span>
          </a>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            onClick={() => {
              setMegaOpen(false);
              setDrawerOpen(true);
            }}
          >
            <Menu size={20} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {megaOpen && (
          <motion.div
            id="mega-collections"
            className="mega-panel"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setMegaOpen(true)}
          >
            <div className="container mega-panel__inner mega-panel__inner--grouped">
              <div className="mega-col">
                <span className="mega-col__title">Men</span>
                <div className="mega-col__list">
                  <Link to="/collections/men" className="mega-col__link" onClick={closeMenus}>All men&apos;s footwear <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/casual?gender=men" className="mega-col__link" onClick={closeMenus}>Sneakers &amp; casual <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/formal?gender=men" className="mega-col__link" onClick={closeMenus}>Formal shoes <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/sports?gender=men" className="mega-col__link" onClick={closeMenus}>Sports shoes <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/sandals?gender=men" className="mega-col__link" onClick={closeMenus}>Sandals &amp; slippers <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections?gender=men&style=Loafer" className="mega-col__link" onClick={closeMenus}>Loafers <ArrowRight size={13} strokeWidth={1.7} /></Link>
                </div>
                <div className="mega-thumb">
                  <img src="/images/cat-men.webp" alt="Men's footwear — demonstration imagery" width={400} height={240} loading="lazy" decoding="async" />
                  <span>Men&apos;s edit</span>
                </div>
              </div>

              <div className="mega-col">
                <span className="mega-col__title">Women</span>
                <div className="mega-col__list">
                  <Link to="/collections/women" className="mega-col__link" onClick={closeMenus}>All women&apos;s footwear <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections?gender=women&style=Pointed%20pump" className="mega-col__link" onClick={closeMenus}>Heels &amp; pumps <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/casual?gender=women" className="mega-col__link" onClick={closeMenus}>Casual &amp; flats <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/sandals?gender=women" className="mega-col__link" onClick={closeMenus}>Sandals <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/sports?gender=women" className="mega-col__link" onClick={closeMenus}>Sports shoes <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections?occasion=party" className="mega-col__link" onClick={closeMenus}>Party wear <ArrowRight size={13} strokeWidth={1.7} /></Link>
                </div>
                <div className="mega-thumb">
                  <img src="/images/cat-women.webp" alt="Women's footwear — demonstration imagery" width={400} height={240} loading="lazy" decoding="async" />
                  <span>Women&apos;s edit</span>
                </div>
              </div>

              <div className="mega-col">
                <span className="mega-col__title">Kids</span>
                <div className="mega-col__list">
                  <Link to="/collections/kids" className="mega-col__link" onClick={closeMenus}>All kids&apos; footwear <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/kids?sort=new" className="mega-col__link" onClick={closeMenus}>New for kids <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/sports?gender=kids" className="mega-col__link" onClick={closeMenus}>Kids sports <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/casual?gender=kids" className="mega-col__link" onClick={closeMenus}>Kids casual <ArrowRight size={13} strokeWidth={1.7} /></Link>
                </div>
                <span className="mega-col__title" style={{ marginTop: 20 }}>Bags &amp; Luggage</span>
                <div className="mega-col__list">
                  <Link to="/collections/bags-luggage" className="mega-col__link" onClick={closeMenus}>All bags &amp; luggage <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/backpacks" className="mega-col__link" onClick={closeMenus}>Backpacks <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/handbags" className="mega-col__link" onClick={closeMenus}>Handbags <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/travel" className="mega-col__link" onClick={closeMenus}>Travel bags <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/luggage" className="mega-col__link" onClick={closeMenus}>Luggage <ArrowRight size={13} strokeWidth={1.7} /></Link>
                </div>
              </div>

              <div className="mega-col">
                <span className="mega-col__title">Collections</span>
                <div className="mega-col__list">
                  <Link to="/collections/all" className="mega-col__link" onClick={closeMenus}>All collections <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/new-arrivals" className="mega-col__link" onClick={closeMenus}>New arrivals <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/brands" className="mega-col__link" onClick={closeMenus}>Brands <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/#find-your-style" className="mega-col__link" onClick={closeMenus}>Occasion collections <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/casual" className="mega-col__link" onClick={closeMenus}>Casual shoes <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/formal" className="mega-col__link" onClick={closeMenus}>Formal shoes <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/collections/sandals" className="mega-col__link" onClick={closeMenus}>Sandals &amp; slippers <ArrowRight size={13} strokeWidth={1.7} /></Link>
                  <Link to="/offers" className="mega-col__link" onClick={closeMenus}>Offers <ArrowRight size={13} strokeWidth={1.7} /></Link>
                </div>
                <div className="mega-thumb">
                  <img src="/images/hero-shoe.webp" alt="Featured collection footwear — demonstration imagery" width={400} height={240} loading="lazy" decoding="async" />
                  <span>Featured edit</span>
                </div>
                <p className="mega-note">
                  Frontend demonstration · {STORE.branch}. Sample pricing only.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-drawer__top">
              <span className="brand">
                <span className="brand__word">{STORE.brand}</span>
                <span className="brand__sub">
                  Footwear &amp;
                  <br />
                  Luggage
                </span>
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                ref={drawerCloseRef}
              >
                <X size={22} strokeWidth={1.6} />
              </button>
            </div>

            <div className="mobile-drawer__links">
              <Link
                to="/"
                className={`mobile-drawer__link${location.pathname === '/' ? ' is-active' : ''}`}
                onClick={closeMenus}
              >
                Home <small>01</small>
              </Link>
              <Link
                to="/collections/all"
                className={`mobile-drawer__link${collectionsActive ? ' is-active' : ''}`}
                onClick={closeMenus}
              >
                Collections <small>02</small>
              </Link>
              {NAV_ITEMS.slice(1).map((item, index) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`mobile-drawer__link${isItemActive(item) ? ' is-active' : ''}`}
                  onClick={closeMenus}
                >
                  {item.label} <small>{String(index + 3).padStart(2, '0')}</small>
                </Link>
              ))}
            </div>

            <div className="mobile-drawer__groups" aria-label="Browse categories">
              {COLLECTION_HIGHLIGHTS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="mobile-drawer__chip"
                  onClick={closeMenus}
                >
                  {item.label}
                </Link>
              ))}
              <Link to="/collections/brands" className="mobile-drawer__chip" onClick={closeMenus}>
                Brands
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  to={categoryPath(category.slug)}
                  className="mobile-drawer__chip"
                  onClick={closeMenus}
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <div className="mobile-drawer__footer">
              <button type="button" className="btn btn--light btn--sm" onClick={openSearch}>
                <Search size={14} strokeWidth={1.7} />
                Search catalogue
              </button>
              <a
                className="btn btn--light btn--sm"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={14} strokeWidth={1.7} />
                WhatsApp enquiry
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
    </>
  );
}
