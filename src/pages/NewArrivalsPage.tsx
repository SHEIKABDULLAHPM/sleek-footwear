import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedTitle } from '../components/AnimatedTitle';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { Seo } from '../components/Seo';
import { useStore } from '../context/StoreContext';

export function NewArrivalsPage() {
  const { products } = useStore();
  const arrivals = products.filter((p) => p.newArrival);
  return (
    <main>
      <Seo
        title="New Arrivals"
        description="The newest demonstration styles at SLEEK Footwear & Luggage, Nagercoil — sample catalogue with WhatsApp enquiry."
      />
      <section className="page-hero" aria-label="New arrivals">
        <div className="container">
          <Reveal>
            <Breadcrumbs trail={[{ label: 'New Arrivals' }]} />
            <AnimatedTitle as="h1" className="page-hero__title">
              New <em>arrivals</em>
            </AnimatedTitle>
            <p className="page-hero__desc">
              Freshly shelved demo styles across footwear and bags. Tap any pair for its full
              story, gallery and WhatsApp enquiry.
            </p>
            <p className="demo-tag" style={{ marginTop: 18, color: 'var(--muted-on-dark)' }}>
              {arrivals.length} demo {arrivals.length === 1 ? 'style' : 'styles'} · Sample prices
            </p>
          </Reveal>
        </div>
      </section>
      <section className="section section--paper" aria-label="New arrival products">
        <div className="container">
          {arrivals.length === 0 ? (
            <div className="catalogue-empty">
              <h3>No new arrivals flagged yet</h3>
              <p>Toggle “New arrival” on styles in the admin demo and they'll appear here instantly.</p>
              <Link className="btn btn--dark" to="/collections" style={{ marginTop: 20 }}>
                Browse the catalogue <ArrowRight size={14} strokeWidth={1.8} />
              </Link>
            </div>
          ) : (
            <div className="product-grid">
              {arrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
