import { MessageCircle } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { CursorFollower } from './components/CursorFollower';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { QuickView } from './components/QuickView';
import { ScrollToTop } from './components/ScrollToTop';
import { Seo } from './components/Seo';
import { StoreProvider } from './context/StoreContext';
import { generalEnquiryUrl } from './lib/shop';
import { useLenis } from './lib/useLenis';
import { AboutPage } from './pages/AboutPage';
import { BrandLandingPage, BrandPage } from './pages/BrandPages';
import { CataloguePage } from './pages/CataloguePage';
import { CategoryPage, CollectionsLandingPage } from './pages/CategoryPages';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NewArrivalsPage } from './pages/NewArrivalsPage';
import { OffersPage } from './pages/OffersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { VisitPage } from './pages/VisitPage';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })),
);

function WhatsAppFloat() {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;
  return (
    <a
      className="wa-float"
      href={generalEnquiryUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
    >
      <span className="wa-float__dot" aria-hidden="true" />
      <MessageCircle size={16} strokeWidth={1.8} aria-hidden="true" />
      <span className="label">WhatsApp enquiry</span>
    </a>
  );
}

function NotFound() {
  return (
    <main className="section section--paper notfound-main">
      <Seo title="Page not found" description="The page you requested could not be found at SLEEK Nagercoil." />
      <div className="container" style={{ textAlign: 'center' }}>
        <p className="eyebrow" style={{ justifyContent: 'center' }}>404 · Page Not Found</p>
        <h1 className="display" style={{ fontSize: 'clamp(48px, 7vw, 96px)', marginTop: 16 }}>
          This path <em>ends here</em>
        </h1>
        <p style={{ marginTop: 16, color: 'var(--muted)' }}>
          The page you asked for is unavailable or has moved.
        </p>
        <div style={{ marginTop: 26 }}>
          <a className="btn btn--dark" href="/">Back to the story</a>
        </div>
      </div>
    </main>
  );
}

function SiteShell() {
  useLenis();
  return (
    <>
      <ScrollToTop />
      <CursorFollower />
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/collections" element={<CataloguePage />} />
        <Route path="/collections/all" element={<CollectionsLandingPage />} />
        <Route path="/collections/brands" element={<BrandLandingPage />} />
        <Route path="/collections/brands/:slug" element={<BrandPage />} />
        <Route path="/collections/:slug" element={<CategoryPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/new-arrivals" element={<NewArrivalsPage />} />
        <Route path="/offers" element={<OffersPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/store" element={<VisitPage />} />
        <Route path="/visit" element={<VisitPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route
          path="/admin-demo"
          element={
            <Suspense
              fallback={
                <main className="admin-shell">
                  <div className="admin-wrap">
                    <p className="demo-tag">Loading the admin demo…</p>
                  </div>
                </main>
              }
            >
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <QuickView />
      <CartDrawer />
      <WhatsAppFloat />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <SiteShell />
    </StoreProvider>
  );
}
