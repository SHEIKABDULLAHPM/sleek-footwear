import { ArrowRight, Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { STORE } from '../config/store';
import { generalEnquiryUrl } from '../lib/shop';

export function VisitPage() {
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent('SLEEK Footwear & Luggage Nagercoil')}&output=embed`;

  return (
    <main>
      <section className="page-hero" aria-label="Visit the SLEEK Nagercoil store">
        <div className="container">
          <Reveal>
            <p className="page-hero__crumb">
              <Link to="/" style={{ color: 'inherit' }}>Home</Link>
              <span aria-hidden="true">/</span> Visit store
            </p>
            <h1 className="page-hero__title">
              Visit <em>Nagercoil</em>
            </h1>
            <p className="page-hero__desc">
              {STORE.brand} {STORE.descriptor} — {STORE.branch}. Come and try the pairs, feel the
              materials and carry the bags for yourself. All details below are placeholders for
              client verification.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper" aria-label="Store details">
        <div className="container">
          <div className="visit-grid">
            <div className="visit-media">
              <img
                src="/images/store-interior.webp"
                alt="SLEEK Nagercoil showroom interior — demonstration imagery"
                width={1400}
                height={1100}
                loading="lazy"
                decoding="async"
              />
              <span className="visit-media__caption">Demo showroom imagery</span>
            </div>
            <div className="visit-info">
              <Reveal>
                <h3>
                  {STORE.brand} {STORE.descriptor} — {STORE.branch}
                </h3>
                <p>
                  The catalogue lives here; the fitting happens in store. Until the verified
                  address and hours are confirmed by the client, use the enquiry buttons below —
                  they open WhatsApp with a prefilled message and send nothing automatically.
                </p>
                <dl className="visit-rows">
                  <div className="visit-row">
                    <dt>
                      <MapPin size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />
                      Address
                    </dt>
                    <dd>
                      {STORE.address.line1}
                      <small>{STORE.address.line2} · {STORE.address.note}</small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt>
                      <Phone size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />
                      Contact
                    </dt>
                    <dd>
                      <a href={STORE.phone.href}>{STORE.phone.display}</a>
                      <small>
                        WhatsApp (demo): {STORE.whatsapp.display} · {STORE.whatsapp.note}
                      </small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt>
                      <Mail size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />
                      Email
                    </dt>
                    <dd>
                      {STORE.email.display}
                      <small>{STORE.email.note}</small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt>
                      <Clock3 size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />
                      Opening hours
                    </dt>
                    <dd>
                      {STORE.hours.map((row) => (
                        <span key={row.days} style={{ display: 'block' }}>
                          {row.days}: {row.time}
                        </span>
                      ))}
                      <small>{STORE.hoursNote}</small>
                    </dd>
                  </div>
                </dl>
                <div className="visit-actions">
                  <a className="btn btn--primary" href={STORE.mapsUrl} target="_blank" rel="noopener noreferrer">
                    <MapPin size={15} strokeWidth={1.8} /> Get directions
                  </a>
                  <a
                    className="btn btn--dark"
                    href={generalEnquiryUrl('Hello SLEEK Nagercoil! I would like to plan a visit to the showroom.')}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={15} strokeWidth={1.8} /> WhatsApp the store
                  </a>
                </div>
              </Reveal>
            </div>
          </div>

          <div className="map-frame">
            <iframe
              title="Map preview — SLEEK Footwear and Luggage, Nagercoil (location to be confirmed)"
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="demo-tag" style={{ marginTop: 14 }}>
            {STORE.mapsNote} — confirm the exact pin with the client before launch.
          </p>
        </div>
      </section>

      <section className="section section--ivory" style={{ paddingTop: 0 }} aria-label="Plan your visit">
        <div className="container">
          <SectionHeading
            eyebrow="Before you come"
            title={<>Shortlist online, <em>try in store</em></>}
            description="Found a pair you like? Open its quick view, note the demo reference, and enquire on WhatsApp before you travel in."
          />
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link className="btn btn--dark" to="/collections">
              Browse the catalogue <ArrowRight size={14} strokeWidth={1.8} />
            </Link>
            <Link className="btn btn--ghost" to="/about">Discover SLEEK</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
