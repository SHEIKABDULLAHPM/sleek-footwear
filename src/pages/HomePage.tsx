import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, MapPin, MessageCircle, Pause, Play, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedTitle } from '../components/AnimatedTitle';
import { BrandMarquee } from '../components/BrandMarquee';
import { Seo } from '../components/Seo';
import { Hero3D } from '../components/Hero3D';
import { Magnetic } from '../components/Magnetic';
import { ProductCard } from '../components/ProductCard';
import { RecentlyViewed } from '../components/RecentlyViewed';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { STORE, PROMO } from '../config/store';
import { availableBrands } from '../data/brands';
import { heroBanners } from '../data/banners';
import { useStore } from '../context/StoreContext';
import { generalEnquiryUrl } from '../lib/shop';

gsap.registerPlugin(ScrollTrigger);

const fadeUp = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
};

function Marquee() {
  const words = [
    'Step into your next story',
    'Footwear & luggage — Nagercoil',
    'The Season Edit',
    'Everyday, considered',
    'Bags for the journey',
  ];
  const group = (key: string) => (
    <div className="marquee__group" key={key} aria-hidden={key === 'b'}>
      {words.map((word) => (
        <span key={word}>{word}</span>
      ))}
    </div>
  );
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {group('a')}
        {group('b')}
      </div>
    </div>
  );
}

export function HomePage() {
  const { products, categories, brands } = useStore();
  const heroRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [catGroup, setCatGroup] = useState<'footwear' | 'bags' | 'all'>('all');
  const [show3D, setShow3D] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);
  const [activeLook, setActiveLook] = useState<{
    title: string;
    brand: string;
    image: string;
    to: string;
    badge: string;
  } | null>(null);
  const bannerTimers = useRef({ hover: false, focus: false, hidden: false });

  const goToBanner = (index: number) => {
    setBannerIndex(((index % heroBanners.length) + heroBanners.length) % heroBanners.length);
  };
  const nextBanner = () => goToBanner(bannerIndex + 1);
  const prevBanner = () => goToBanner(bannerIndex - 1);

  // Autoplay: pauses on hover/focus/hidden tab, manual toggle, reduced-motion.
  useEffect(() => {
    if (bannerPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      const flags = bannerTimers.current;
      if (flags.hover || flags.focus || flags.hidden || document.hidden) return;
      setBannerIndex((current) => (current + 1) % heroBanners.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [bannerPaused]);

  useEffect(() => {
    const onVis = () => {
      bannerTimers.current.hidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const activeBanner = heroBanners[bannerIndex];

  const featured = useMemo(() => products.filter((p) => p.featured).slice(0, 4), [products]);
  const newArrivals = useMemo(() => products.filter((p) => p.newArrival).slice(0, 4), [products]);
  const visibleCategories = useMemo(
    () => (catGroup === 'all' ? categories : categories.filter((c) => c.group === catGroup)),
    [categories, catGroup],
  );

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setShow3D(fine && !reduced);
  }, []);

  // GSAP: hero parallax + image scale, and the horizontal "Collections in Motion" track.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const media = heroRef.current?.querySelector('.hero__slide.is-active img');
      if (media) {
        gsap.fromTo(
          media,
          { scale: 1.12, yPercent: -4 },
          {
            scale: 1,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true },
          },
        );
      }
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(min-width: 901px)').matches) return;
    const ctx = gsap.context(() => {
      const distance = (): number => Math.max(0, track.scrollWidth - window.innerWidth + 80);
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: track.parentElement,
          start: 'top 12%',
          end: () => `+=${distance()}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => ctx.revert();
  }, [categories.length]);

  const catClass = (index: number): string => {
    if (index === 0) return ' cat-card--wide';
    if (index === 1) return ' cat-card--tall';
    if (index === 2 || index === 3) return ' cat-card--half';
    return ' cat-card--third';
  };

  return (
    <main>
      <Seo title={undefined} description="SLEEK Footwear & Luggage, Nagercoil — a premium frontend showcase of footwear, bags, luggage and brands. Demonstration catalogue with sample products and WhatsApp enquiry." />
      {/* ---------------- Cinematic hero with GSAP + Three.js ---------------- */}
      <section
        className="hero"
        ref={heroRef}
        aria-label="SLEEK Nagercoil — hero banner slideshow"
        onMouseEnter={() => { bannerTimers.current.hover = true; }}
        onMouseLeave={() => { bannerTimers.current.hover = false; }}
        onFocus={() => { bannerTimers.current.focus = true; }}
        onBlur={() => { bannerTimers.current.focus = false; }}
      >
        <div className="hero__slides" aria-hidden="true">
          {heroBanners.map((banner, index) => (
            <div
              key={banner.id}
              className={`hero__slide${index === bannerIndex ? ' is-active' : ''}`}
              aria-hidden={index !== bannerIndex}
            >
              <img
                src={banner.image}
                alt=""
                width={1920}
                height={1280}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </div>
          ))}
        </div>
        <div className="hero__veil" aria-hidden="true" />
        {show3D && bannerIndex === 0 && (
          <div className="hero__canvas" aria-hidden="true">
            <Hero3D />
          </div>
        )}
        <div className="hero__rail" aria-hidden="true">
          Nagercoil · Est. for the everyday
        </div>
        <div className="hero__inner">
          <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeBanner.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
            transition={{ duration: 0.5 }}
          >
          <motion.p
            className="hero__eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeBanner.eyebrow}
          </motion.p>
          <h1 className="hero__title">
            {activeBanner.title} <em>{activeBanner.accentWord}</em>
          </h1>
          <motion.p
            className="hero__lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeBanner.lead}
          </motion.p>
          <motion.div
            className="hero__ctas"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Magnetic>
              <Link className="btn btn--primary" to={activeBanner.primaryTo}>
                {activeBanner.primaryLabel} <ArrowRight size={15} strokeWidth={1.8} />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link className="btn btn--ghost-light" to={activeBanner.secondaryTo}>
                {activeBanner.secondaryLabel}
              </Link>
            </Magnetic>
          </motion.div>
          <motion.div
            className="hero__meta"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.95 }}
            aria-label="Collection highlights"
          >
            <span><i /> {products.length} demo styles</span>
            <span><i /> Footwear · Bags · Luggage</span>
            <span><i /> Sample pricing only</span>
          </motion.div>
          </motion.div>
          </AnimatePresence>
        </div>
        <div className="hero__foot">
          <span className="hero__hint">
            <Sparkles size={13} strokeWidth={1.7} aria-hidden="true" />
            {show3D ? 'Move your cursor — the still-life responds' : 'Scroll to begin the story'}
          </span>
          <div className="hero__controls" aria-label="Hero banner controls">
            <button type="button" className="hero__nav-btn" onClick={prevBanner} aria-label="Previous banner">
              <ChevronLeft size={17} strokeWidth={1.8} />
            </button>
            <div className="hero__dots" role="tablist" aria-label="Choose banner">
              {heroBanners.map((banner, index) => (
                <button
                  key={banner.id}
                  type="button"
                  role="tab"
                  aria-selected={index === bannerIndex}
                  aria-label={`Banner ${index + 1}: ${banner.title} ${banner.accentWord}`}
                  className={`hero__dot${index === bannerIndex ? ' is-active' : ''}`}
                  onClick={() => goToBanner(index)}
                >
                  <span className="hero__dot-fill" key={`${banner.id}-${index === bannerIndex ? bannerIndex : 'idle'}`} />
                </button>
              ))}
            </div>
            <button type="button" className="hero__nav-btn" onClick={nextBanner} aria-label="Next banner">
              <ChevronRight size={17} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="hero__nav-btn"
              onClick={() => setBannerPaused((value) => !value)}
              aria-label={bannerPaused ? 'Play banner slideshow' : 'Pause banner slideshow'}
              aria-pressed={bannerPaused}
            >
              {bannerPaused ? <Play size={15} strokeWidth={1.8} /> : <Pause size={15} strokeWidth={1.8} />}
            </button>
            <span className="hero__counter" aria-live="polite">{bannerIndex + 1} / {heroBanners.length}</span>
          </div>
          <span className="hero__scroll" aria-hidden="true">
            Scroll
            <span className="hero__scroll-line" />
          </span>
          <span className="hero__foot-note">
            SLEEK Footwear &amp; Luggage · Nagercoil
          </span>
        </div>
      </section>

      <Marquee />

      {/* ---------------- Brands Available at SLEEK (seamless logo marquee) ---------------- */}
      <section className="section section--ivory" style={{ paddingBlock: 'clamp(48px, 5vw, 76px)' }} aria-label="Brands available at SLEEK">
        <div className="container">
          <SectionHeading
            index="00"
            eyebrow="Brands Available at SLEEK"
            title={<>Brands you love. <em>Collections you&apos;ll discover.</em></>}
            description="Explore a selection of popular footwear brands available through our collections — tap any logo to open its dedicated collection page."
            action={
              <Link className="link-line" to="/collections/brands">
                All brands <ArrowRight size={13} strokeWidth={1.8} />
              </Link>
            }
          />
        </div>
        <Reveal>
          <BrandMarquee brands={availableBrands(brands)} ariaLabel="Brands available at SLEEK — logos link to brand collections" />
        </Reveal>
      </section>


      {/* ---------------- Find Your Style (§2.2) ---------------- */}
      <section className="section section--paper" id="find-your-style" aria-label="Find your style">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Find your style"
            title={<>FIND YOUR <em>STYLE</em></>}
            description="Start from the moment, not the product — pick a register and the catalogue filters itself to match."
          />
          <div className="style-grid">
            {[
              { title: 'Everyday Essentials', copy: 'Easy courts and canvas for the daily rotation.', image: '/images/edit-everyday.webp', to: '/collections/casual', alt: 'Everyday essentials footwear — demonstration imagery' },
              { title: 'Office & Formal', copy: 'Derbies, oxfords and slip-ons with quiet polish.', image: '/images/cat-formal.webp', to: '/collections/formal', alt: 'Office and formal footwear — demonstration imagery' },
              { title: 'Sports & Performance', copy: 'Runners and trainers built for the next kilometre.', image: '/images/cat-sports.webp', to: '/collections/sports', alt: 'Sports and performance footwear — demonstration imagery' },
              { title: 'Casual Comfort', copy: 'Low tops and slides for slow weekends.', image: '/images/cat-casual.webp', to: '/collections/casual', alt: 'Casual comfort footwear — demonstration imagery' },
              { title: 'Party & Occasion', copy: 'Pointed pumps and statement bags for evenings out.', image: '/images/edit-afterhours.webp', to: '/collections?occasion=party', alt: 'Party and occasion styling — demonstration imagery' },
              { title: 'Travel & Outdoor', copy: 'Packs, trolleys and rugged sandals for the journey.', image: '/images/cat-luggage.webp', to: '/collections/bags-luggage', alt: 'Travel and outdoor collection — demonstration imagery' },
              { title: 'Premium Sneakers', copy: 'The icons — court classics and knit runners.', image: '/images/offer-sneaker.webp', to: '/collections?style=Court%20sneaker', alt: 'Premium sneakers — demonstration imagery' },
              { title: 'Ethnic & Traditional', copy: 'Considered pairs for festive and family occasions.', image: '/images/cat-women.webp', to: '/collections/women', alt: "Women's festive footwear — demonstration imagery" },
            ].map((card, index) => (
              <Reveal key={card.title} delay={(index % 4) * 0.07} className={`style-card${index === 0 ? ' style-card--wide' : ''}`}>
                <Link to={card.to} aria-label={`Explore ${card.title}`}>
                  <span className="style-card__media">
                    <img src={card.image} alt={card.alt} width={900} height={640} loading="lazy" decoding="async" />
                  </span>
                  <span className="style-card__body">
                    <span className="style-card__title">{card.title}</span>
                    <span className="style-card__copy">{card.copy}</span>
                    <span className="style-card__cta">Explore <ArrowUpRight size={13} strokeWidth={1.8} /></span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Watch & Shop (§2.3) ---------------- */}
      <section className="section section--ink" aria-label="Watch and shop — visual discovery">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Watch & shop"
            tone="dark"
            title={<>SEE THE STYLE. <em>EXPLORE THE COLLECTION.</em></>}
            description="Tap any look to preview the editorial story and shop the featured collection."
          />
          <div className="watch-grid">
            {[
              { title: 'The Everyday Court', brand: 'Nike edit', image: '/images/edit-everyday.webp', to: '/collections/brands/nike', alt: 'Everyday court styling', badge: 'Casual' },
              { title: 'After Hours, Polished', brand: 'Formal edit', image: '/images/edit-afterhours.webp', to: '/collections/formal', alt: 'After-hours formal styling', badge: 'Formal' },
              { title: 'Her Line, Her Pace', brand: "Women's edit", image: '/images/edit-women.webp', to: '/collections/women', alt: "Women's styling", badge: 'Women' },
              { title: 'Away, Lightly', brand: 'Bags & luggage', image: '/images/edit-away.webp', to: '/collections/bags-luggage', alt: 'Travel styling', badge: 'Travel' },
            ].map((card) => (
              <Reveal key={card.title} className="watch-card">
                <button
                  type="button"
                  className="watch-card__trigger"
                  onClick={() => setActiveLook(card)}
                  aria-label={`Preview ${card.title}`}
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 0, padding: 0, color: 'inherit', cursor: 'pointer' }}
                >
                  <span className="watch-card__media">
                    <img src={card.image} alt={card.alt} width={800} height={1000} loading="lazy" decoding="async" />
                    <span className="watch-card__badge">{card.badge}</span>
                    <span className="watch-card__play" aria-hidden="true">
                      <Play size={16} strokeWidth={1.8} />
                    </span>
                  </span>
                  <span className="watch-card__body">
                    <span className="watch-card__brand">{card.brand}</span>
                    <span className="watch-card__title">{card.title}</span>
                    <span className="watch-card__cta">Preview &amp; shop <ArrowUpRight size={13} strokeWidth={1.8} /></span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Recently Viewed (§2.4) ---------------- */}
      <section className="section section--ivory" aria-label="Recently viewed products">
        <div className="container">
          <SectionHeading
            index="06"
            eyebrow="Your browsing trail"
            title={<>Recently <em>viewed</em></>}
            description="Picked up where you left off — stored only in this browser."
          />
          <RecentlyViewed />
        </div>
      </section>

      {/* ---------------- Category discovery (GSAP reveals) ---------------- */}
      <section className="section section--paper" aria-label="Shop by category">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Visual discovery"
            title={<>Choose your <em>next chapter</em></>}
            description="Eleven ways to step out — from everyday courts to weekender bags. Tap a world to filter the catalogue instantly."
            action={
              <Link className="link-line" to="/collections">
                View all <ArrowRight size={13} strokeWidth={1.8} />
              </Link>
            }
          />
          <div className="cat-tabs" role="tablist" aria-label="Category groups">
            {(
              [
                { id: 'all', label: 'All categories' },
                { id: 'footwear', label: 'Footwear' },
                { id: 'bags', label: 'Bags & Luggage' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={catGroup === tab.id}
                className={catGroup === tab.id ? 'is-active' : ''}
                onClick={() => setCatGroup(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <motion.div className="cat-grid" layout>
            {visibleCategories.map((category, index) => (
              <motion.div
                key={category.slug}
                layout
                initial={{ opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.8, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={`cat-card${catClass(index)}`}
              >
                <Link
                  to={`/collections?category=${category.slug}`}
                  aria-label={`Explore ${category.name} collection`}
                  style={{ display: 'contents' }}
                >
                  <img
                    src={category.image}
                    alt={`${category.name} — demonstration imagery`}
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="cat-card__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="cat-card__body">
                    <span className="cat-card__kicker">
                      {category.group === 'footwear' ? 'Footwear' : 'Bags & Luggage'}
                    </span>
                    <span className="cat-card__title">{category.name}</span>
                    <span className="cat-card__short">{category.short}</span>
                    <span className="cat-card__cta">
                      Explore collections <ArrowUpRight size={14} strokeWidth={1.8} />
                    </span>
                  </span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ---------------- Featured products (Motion) ---------------- */}
      <section className="section section--ivory" aria-label="Featured products">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Featured products"
            title={<>The pairs <em>everyone notices</em></>}
            description="A short edit of featured styles from the demo catalogue. Hover for the alternate view, tap for the full story."
            action={
              <Link className="link-line" to="/collections">
                Shop the catalogue <ArrowRight size={13} strokeWidth={1.8} />
              </Link>
            }
          />
          <div className="product-grid">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} eager={index < 2} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- New arrivals (Motion) ---------------- */}
      <section className="section section--paper" aria-label="New arrivals">
        <div className="container">
          <SectionHeading
            index="04"
            eyebrow="New arrivals"
            title={<>Just landed, <em>already loved</em></>}
            action={
              <Link className="link-line" to="/new-arrivals">
                See all new <ArrowRight size={13} strokeWidth={1.8} />
              </Link>
            }
          />
          <div className="product-grid">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Everyday style editorial ---------------- */}
      <section className="section section--ivory" aria-label="Find your everyday style">
        <div className="container">
          <div className="story-duo">
            <motion.div className="story-duo__media" {...fadeUp}>
              <img
                data-parallax
                src="/images/story-main.webp"
                alt="Curated footwear wall — demonstration imagery"
                width={1400}
                height={1100}
                loading="lazy"
                decoding="async"
                style={{ height: '118%' }}
              />
            </motion.div>
            <div className="story-duo__copy">
              <Reveal>
                <p className="eyebrow">
                  <span className="section-heading__index">05</span> Find your everyday style
                </p>
                <AnimatedTitle as="h2" className="display" >
                  From morning meetings to <em>midnight plans</em>
                </AnimatedTitle>
                <p>
                  Casual, formal, sports and lifestyle — four registers, one wardrobe. The demo
                  catalogue lets you filter by category, brand and price to rehearse the exact
                  shopping rhythm the live store will use.
                </p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
                  <Link className="btn btn--dark" to="/collections/casual">
                    Casual edit <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                  <Link className="btn btn--ghost" to="/collections/formal">
                    Formal edit
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Promotional campaign ---------------- */}
      <section className="offer" aria-label="Promotional offers — sample content">
        <div className="offer__grid">
          <div className="offer__media">
            <img
              data-parallax
              src="/images/offer-sneaker.webp"
              alt="Season edit sneaker campaign image — demonstration"
              width={1400}
              height={1200}
              loading="lazy"
              decoding="async"
              style={{ height: '118%' }}
            />
          </div>
          <div className="offer__copy">
            <Reveal>
              <span className="offer__badge">{PROMO.offer} — sample</span>
              <AnimatedTitle as="h2" className="offer__title">
                {PROMO.headline} <em>is here</em>
              </AnimatedTitle>
              <p>
                A campaign-style moment for the season edit. This offer, code and pricing are
                editable demo content — clearly marked sample until the client confirms a live
                promotion.
              </p>
              <span className="offer__code">
                Demo code · {PROMO.code}
              </span>
              <div>
                <Link className="btn btn--primary" to="/collections">
                  Explore the edit <ArrowRight size={14} strokeWidth={1.8} />
                </Link>
              </div>
              <p style={{ marginTop: 16, fontSize: 12 }}>{PROMO.note}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- Beyond footwear ---------------- */}
      <section className="section section--paper" aria-label="Beyond footwear — bags and luggage">
        <div className="container">
          <div className="story-duo">
            <div className="story-duo__copy">
              <Reveal>
                <p className="eyebrow">
                  <span className="section-heading__index">06</span> Beyond footwear
                </p>
                <AnimatedTitle as="h2" className="display">
                  Carry it <em>beautifully</em>
                </AnimatedTitle>
                <p>
                  Backpacks for the commute, handbags for the finish, and luggage that leaves
                  well. The bags &amp; luggage catalogue shares the same search, filters and
                  WhatsApp enquiry flow as footwear.
                </p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
                  <Link className="btn btn--dark" to="/collections/bags-luggage">
                    Bags &amp; luggage <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                  <Link className="btn btn--ghost" to="/collections/luggage">
                    Luggage only
                  </Link>
                </div>
              </Reveal>
            </div>
            <motion.div className="story-duo__media story-duo__media--tall" {...fadeUp}>
              <img
                data-parallax
                src="/images/cat-luggage.webp"
                alt="Luggage collection — demonstration imagery"
                width={1200}
                height={1500}
                loading="lazy"
                decoding="async"
                style={{ height: '118%' }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ---------------- Visit the store ---------------- */}
      <section className="section section--ivory" aria-label="Visit the Nagercoil store">
        <div className="container">
          <SectionHeading
            index="07"
            eyebrow="Visit the showroom"
            title={<>See it in person, <em>in Nagercoil</em></>}
          />
          <div className="visit-grid">
            <motion.div className="visit-media" {...fadeUp}>
              <img
                data-parallax
                src="/images/store-interior.webp"
                alt="SLEEK showroom interior — demonstration imagery"
                width={1400}
                height={1100}
                loading="lazy"
                decoding="async"
                style={{ height: '118%' }}
              />
              <span className="visit-media__caption">Demo showroom imagery</span>
            </motion.div>
            <div className="visit-info">
              <Reveal>
                <h3>
                  {STORE.brand} {STORE.descriptor} — {STORE.branch}
                </h3>
                <p>
                  Browse the catalogue online, then come and feel the leather, zip the zips and
                  walk the pairs in store. Details below are placeholders for client verification.
                </p>
                <dl className="visit-rows">
                  <div className="visit-row">
                    <dt>Address</dt>
                    <dd>
                      {STORE.address.line1}
                      <small>{STORE.address.line2} · {STORE.address.note}</small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt>Contact</dt>
                    <dd>
                      <a href={STORE.phone.href}>{STORE.phone.display}</a>
                      <small>{STORE.phone.note}</small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt>Opening hours</dt>
                    <dd>
                      {STORE.hours.map((row) => (
                        <span key={row.days} style={{ display: 'block' }}>
                          {row.days}: {row.time}
                        </span>
                      ))}
                      <small>{STORE.hoursNote} · {STORE.hours[0]?.time}</small>
                    </dd>
                  </div>
                </dl>
                <div className="visit-actions">
                  <a
                    className="btn btn--primary"
                    href={STORE.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin size={15} strokeWidth={1.8} /> Get directions
                  </a>
                  <a
                    className="btn btn--dark"
                    href={generalEnquiryUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={15} strokeWidth={1.8} /> WhatsApp the store
                  </a>
                  <Link className="btn btn--ghost" to="/store">
                    Store details <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {activeLook && (
          <motion.div
            className="cart-backdrop"
            style={{ justifyContent: 'center', alignItems: 'center', padding: 20 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveLook(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeLook.title}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 'min(760px, 100%)',
                background: 'var(--ink)',
                color: 'var(--white)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4 / 5', overflow: 'hidden' }}>
                <motion.img
                  src={activeLook.image}
                  alt={activeLook.title}
                  initial={{ scale: 1 }}
                  animate={{ scale: 1.08 }}
                  transition={{ duration: 8, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span className="watch-card__badge">{activeLook.badge}</span>
              </div>
              <div style={{ padding: '28px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <p className="eyebrow" style={{ color: 'var(--accent)' }}>{activeLook.brand}</p>
                  <h3 className="display" style={{ fontSize: 32, marginTop: 8 }}>{activeLook.title}</h3>
                  <p style={{ marginTop: 12, color: 'rgba(255,255,255,0.72)', fontSize: 14, lineHeight: 1.6 }}>
                    Curated from our Nagercoil showroom edit. Explore the full collection to pick your size and add directly to your bag.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link
                    to={activeLook.to}
                    className="btn btn--light"
                    onClick={() => setActiveLook(null)}
                  >
                    Shop this collection <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    style={{ color: 'var(--white)', borderColor: 'rgba(255,255,255,0.24)' }}
                    onClick={() => setActiveLook(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
