import { ArrowRight, ArrowUpRight, BadgePercent } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedTitle } from '../components/AnimatedTitle';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { Seo } from '../components/Seo';
import { PROMO } from '../config/store';
import { useStore } from '../context/StoreContext';

export function OffersPage() {
  const { promotions, products } = useStore();
  const visiblePromos = promotions.filter((promo) => promo.visible);
  const discounted = products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 4);
  const heroPromo = visiblePromos[0];

  return (
    <main>
      <Seo
        title="Offers"
        description="Sample promotional campaigns for the SLEEK Nagercoil demo. All offers, codes and percentages are editable demonstration content — not live promotions."
      />
      <section className="page-hero" aria-label="Offers">
        <div className="container">
          <Reveal>
            <Breadcrumbs trail={[{ label: 'Offers' }]} />
            <AnimatedTitle as="h1" className="page-hero__title">
              Offers &amp; <em>campaigns</em>
            </AnimatedTitle>
            <p className="page-hero__desc">
              Campaign-style moments, not discount cards. Everything on this page is editable
              demo content — percentages and codes stay samples until the client confirms a
              live promotion.
            </p>
          </Reveal>
        </div>
      </section>

      {heroPromo && (
        <section className="offer" aria-label={heroPromo.title}>
          <div className="offer__grid">
            <div className="offer__media">
              <img
                src={heroPromo.image}
                alt={`${heroPromo.title} campaign image — demonstration`}
                width={1400}
                height={1200}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="offer__copy">
              <Reveal>
                <p className="eyebrow eyebrow--dark">{heroPromo.kicker}</p>
                {heroPromo.badge && <span className="offer__badge" style={{ marginTop: 18 }}>{heroPromo.badge}</span>}
                <h2 className="offer__title">{heroPromo.title}</h2>
                <p>{heroPromo.description}</p>
                <span className="offer__code">
                  <BadgePercent size={15} strokeWidth={1.8} aria-hidden="true" />
                  Demo code · {PROMO.code}
                </span>
                <div>
                  <Link className="btn btn--primary" to={heroPromo.ctaTo}>
                    {heroPromo.ctaLabel} <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                </div>
                <p style={{ marginTop: 16, fontSize: 12 }}>{PROMO.note}</p>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {visiblePromos.length > 1 && (
        <section className="section section--paper" aria-label="More campaigns">
          <div className="container">
            <Reveal>
              <p className="eyebrow"><span className="section-heading__index">01</span> More campaigns</p>
              <h2 className="display" style={{ fontSize: 'clamp(34px, 4vw, 58px)', marginTop: 12 }}>
                The season, <em>in chapters</em>
              </h2>
            </Reveal>
            <div className="cat-grid" style={{ marginTop: 36 }}>
              {visiblePromos.slice(1).map((promo, index) => (
                <Reveal key={promo.id} className={index === 0 ? 'cat-card cat-card--wide' : 'cat-card cat-card--tall'}>
                  <Link to={promo.ctaTo} aria-label={`${promo.ctaLabel}: ${promo.title}`} style={{ display: 'contents' }}>
                    <img src={promo.image} alt={`${promo.title} — demonstration imagery`} width={1200} height={800} loading="lazy" decoding="async" />
                    <span className="cat-card__body">
                      <span className="cat-card__kicker">{promo.kicker}</span>
                      <span className="cat-card__title">{promo.title}</span>
                      <span className="cat-card__short">{promo.description}</span>
                      <span className="cat-card__cta">{promo.ctaLabel} <ArrowUpRight size={14} strokeWidth={1.8} /></span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section--ivory" aria-label="Promotional products — sample pricing">
        <div className="container">
          <Reveal>
            <p className="eyebrow"><span className="section-heading__index">02</span> Promotional edit</p>
            <h2 className="display" style={{ fontSize: 'clamp(34px, 4vw, 58px)', marginTop: 12 }}>
              Priced to <em>notice</em> — sample only
            </h2>
            <p style={{ marginTop: 14, color: 'var(--muted)', maxWidth: '56ch', lineHeight: 1.75 }}>
              Demo styles with a compare-at price. Every figure here is sample content; the live
              store will confirm real pricing in person.
            </p>
          </Reveal>
          {discounted.length > 0 ? (
            <div className="product-grid" style={{ marginTop: 32 }}>
              {discounted.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p style={{ marginTop: 24, color: 'var(--muted)' }}>No compare-at demo prices right now — browse the full catalogue instead.</p>
          )}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
            <Link className="btn btn--dark" to="/collections">Shop the catalogue <ArrowRight size={14} strokeWidth={1.8} /></Link>
            <Link className="btn btn--ghost" to="/new-arrivals">New arrivals</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
