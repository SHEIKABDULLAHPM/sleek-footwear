# SLEEK Footwear & Luggage — Nagercoil Branch (Frontend Demo)

Premium Showcase + Product Catalogue. Frontend only — no backend, database, auth,
cart, checkout or payments. Products, prices, brands, promotions and store details
are clearly-labelled demonstration content. Editable values live in `src/config/store.ts`.

## Run

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Stack

- React 18 + TypeScript + Vite, React Router 6
- GSAP + ScrollTrigger (hero parallax, word-mask type, horizontal storytelling, image parallax)
- Lenis smooth scrolling synced with ScrollTrigger (off for reduced-motion)
- Three.js + React Three Fiber + drei (mouse-reactive hero still-life, desktop only, image fallback)
- Motion + Framer Motion (cards, drawers, modals, admin), Lucide icons
- R3F v8 / three 0.169 pinned for React 18 compatibility (installed with --legacy-peer-deps)

## Routes

| Route | Screen |
|---|---|
| `/` | Home — hero (3D), **Brands Available at SLEEK logo marquee**, categories, featured, collections-in-motion, new arrivals, editorial, sample offer, store preview |
| `/collections` | Full catalogue — search/filter/sort (URL-synced), mobile filter sheet |
| `/collections/all` | Collections landing (11 category cards) |
| `/collections/:slug` | men · women · kids · sports · casual · formal · sandals · backpacks · handbags · travel · luggage · bags-luggage · footwear |
| `/products/:slug` | Product detail — gallery, tap-to-zoom, specs, related, WhatsApp enquiry |
| `/new-arrivals` | New arrivals grid |
| `/offers` | Campaign page driven by admin promotions (sample offers) |
| `/collections/brands` | Brand directory — featured + all 13 brands available at SLEEK |
| `/collections/brands/:slug` | Brand collection — hero, intro, searchable/filterable/sortable catalogue, related brands |
| `/about` | Discover SLEEK |
| `/store` (alias `/visit`) | Nagercoil showroom — placeholder details, map embed, directions |
| `/contact` | Contact details + frontend-only enquiry form demo (validation + success state) |
| `/admin-demo` | Mock admin (lazy): sidebar Overview / Products / Categories / Brands / Promotions CRUD |
| `*` | Custom 404 |

Each route sets its own title/meta/OG/canonical; LocalBusiness JSON-LD uses verified
fields only (city/region — no invented address, hours, phone or ratings). `public/robots.txt`
and `public/sitemap.xml` included.

## Notes

- WhatsApp links are `wa.me` URLs with prefilled messages incl. product page URL;
  number is the placeholder in `src/config/store.ts` — replace before launch.
- Admin edits persist to localStorage (`sleek-demo-store-v4`) and reflect in public views.
- Brand logos in `public/images/brands/` are typographic demonstration wordmarks (generated SVGs, not traced official logos) — replace with licensed assets at launch. Classification: every demo brand is `isAvailable: true, isCollaborating: false`; collaboration badges appear only when the client verifies a partnership in [src/data/brands.ts](src/data/brands.ts).
- Demo imagery sits in `public/images/` — replace with verified SLEEK assets at launch.
