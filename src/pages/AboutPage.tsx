import { ArrowRight, Compass, Leaf, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedTitle } from '../components/AnimatedTitle';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { STORE } from '../config/store';
import { generalEnquiryUrl } from '../lib/shop';

const VALUES = [
  {
    icon: Compass,
    title: 'Considered, not crowded',
    copy: 'A tight edit beats a tall pile. Every style in this demo earns its place — the live catalogue will be curated the same way, in store.',
  },
  {
    icon: Ruler,
    title: 'Fit before fashion',
    copy: 'Shoes are personal. Try the pair, walk the floor, ask us anything — the catalogue is a preview, the shop floor is the fitting room.',
  },
  {
    icon: Leaf,
    title: 'Made to be kept',
    copy: 'Quiet colours, honest materials, shapes that outlive a season. Demonstration storytelling today; verified product care details tomorrow.',
  },
];

export function AboutPage() {
  return (
    <main>
      <section className="page-hero" aria-label="Discover SLEEK">
        <div className="container">
          <Reveal>
            <p className="page-hero__crumb">
              <Link to="/" style={{ color: 'inherit' }}>Home</Link>
              <span aria-hidden="true">/</span> Discover SLEEK
            </p>
            <h1 className="page-hero__title">
              Discover <em>SLEEK</em>
            </h1>
            <p className="page-hero__desc">
              {STORE.brand} {STORE.descriptor} — {STORE.branch}. A frontend demonstration of how
              the Nagercoil showroom could present its world: cinematic, considered, and easy to
              browse from anywhere.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper" aria-label="Brand story">
        <div className="container">
          <div className="story-duo">
            <div className="story-duo__media story-duo__media--tall" style={{ overflow: 'hidden' }}>
              <img
                src="/images/story-main.webp"
                alt="SLEEK footwear editorial — demonstration imagery"
                width={1200}
                height={1500}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="story-duo__copy">
              <Reveal>
                <p className="eyebrow">
                  <span className="section-heading__index">01</span> Our story — demo copy
                </p>
                <AnimatedTitle as="h2" className="display">
                  Built around the <em>everyday walk</em>
                </AnimatedTitle>
                <p>
                  This page is intentionally written as editable sample copy. It rehearses the
                  Discover SLEEK story the client will sign off: why the⁴ Nagercoil branch exists,
                  what it stands for, and how the online catalogue leads back to the shop floor.
                </p>
                <p>
                  Nothing here asserts unverified history, awards or claims. Replace this text with
                  the verified brand story before launch — the layout, imagery and rhythm stay.
                </p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
                  <Link className="btn btn--primary" to="/collections">
                    Explore the catalogue <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                  <Link className="btn btn--ghost" to="/store">Visit the store</Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ivory" aria-label="What we stand for">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="What we stand for"
            title={<>Three quiet <em>promises</em></>}
          />
          <Reveal>
            <div className="values-grid">
              {VALUES.map((value) => (
                <article className="values-grid__cell" key={value.title}>
                  <value.icon size={24} strokeWidth={1.5} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                  <h3>{value.title}</h3>
                  <p>{value.copy}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--ink" aria-label="Experience SLEEK in motion">
        <div className="container">
          <Reveal>
            <p className="eyebrow eyebrow--dark">
              <span className="section-heading__index">03</span> Experience it
            </p>
            <AnimatedTitle as="h2" className="big-statement">
              Seen online. <em>Felt in store.</em>
            </AnimatedTitle>
            <p style={{ marginTop: 22, maxWidth: '52ch', color: 'var(--muted-on-dark)', lineHeight: 1.75 }}>
              The demo catalogue is the rehearsal — search, filters, quick views and WhatsApp
              enquiries all work exactly as they will live. The fitting, the leather and the last
              word still happen in Nagercoil.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 30 }}>
              <Link className="btn btn--primary" to="/collections">
                Browse the edit <ArrowRight size={14} strokeWidth={1.8} />
              </Link>
              <a className="btn btn--ghost-light" href={generalEnquiryUrl()} target="_blank" rel="noopener noreferrer">
                Ask on WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
