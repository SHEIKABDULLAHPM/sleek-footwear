import { ArrowUpRight, Info, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEMO_DISCLAIMER, STORE } from '../config/store';
import { generalEnquiryUrl } from '../lib/shop';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__lead">
            <span className="brand">
              <span className="brand__word">{STORE.brand}</span>
            </span>
            <p>
              Footwear, bags and luggage for the everyday and the occasion — presented through a
              frontend demonstration for the {STORE.branch} showroom.
            </p>
            <div className="site-footer__meta-line">
              <span>{STORE.branch}</span>
              <span aria-hidden="true">·</span>
              <span>{STORE.city}, {STORE.region}</span>
            </div>
          </div>

          <div>
            <h2 className="site-footer__col-title">Explore</h2>
            <nav className="site-footer__links" aria-label="Footer — explore">
              <Link to="/">Home</Link>
              <Link to="/collections/all">All collections</Link>
              <Link to="/collections/brands">Brands</Link>
              <Link to="/new-arrivals">New arrivals</Link>
              <Link to="/about">Discover SLEEK</Link>
              <Link to="/offers">Offers</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/store">Visit the store</Link>
            </nav>
          </div>

          <div>
            <h2 className="site-footer__col-title">Shop by style</h2>
            <nav className="site-footer__links" aria-label="Footer — shop">
              <Link to="/collections/men">Men</Link>
              <Link to="/collections/women">Women</Link>
              <Link to="/collections/kids">Kids</Link>
              <Link to="/collections/sports">Sports</Link>
              <Link to="/collections/bags-luggage">Bags &amp; Luggage</Link>
            </nav>
          </div>

          <div>
            <h2 className="site-footer__col-title">Visit the showroom</h2>
            <div className="site-footer__links">
              <span>{STORE.address.line1}</span>
              <span>{STORE.address.line2}</span>
              <span>{STORE.phone.display}</span>
              <span>{STORE.hours[0]?.time}</span>
              <a href={STORE.mapsUrl} target="_blank" rel="noopener noreferrer">
                Open map search <ArrowUpRight size={12} strokeWidth={1.7} />
              </a>
              <a
                href={generalEnquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer__wa"
              >
                <MessageCircle size={14} strokeWidth={1.7} />
                WhatsApp enquiry
              </a>
            </div>
            <p className="site-footer__meta-line">
              Placeholder details — verify with the client before launch.
            </p>
          </div>
        </div>

        <div className="site-footer__disclaimer">
          <Info size={15} strokeWidth={1.7} />
          <p>
            <strong>Frontend demonstration.</strong> {DEMO_DISCLAIMER} Images are demonstration
            assets, not official SLEEK photography or verified inventory. Store contact details,
            hours and map links are placeholders. Manage the sample catalogue in the{' '}
            <Link to="/admin-demo">admin dashboard demo</Link>.
          </p>
        </div>

        <div className="site-footer__bottom">
          <span>© {year} SLEEK Footwear &amp; Luggage — {STORE.branch} · Demo experience</span>
          <span>
            <Link to="/admin-demo">Admin demo</Link> · <Link to="/store">Visit store</Link>
          </span>
        </div>
      </div>
      <div className="site-footer__wordmark" aria-hidden="true">
        SLEEK
      </div>
    </footer>
  );
}
