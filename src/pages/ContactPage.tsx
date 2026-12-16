import { ArrowRight, CheckCircle2, Clock3, Info, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { Seo } from '../components/Seo';
import { STORE, WHATSAPP_DISCLAIMER } from '../config/store';
import { generalEnquiryUrl } from '../lib/shop';

const SUBJECTS = [
  'Product enquiry',
  'Store visit',
  'Size & fit question',
  'Bags & luggage',
  'Offers (demo)',
  'Other',
];

const MOBILE_PATTERN = /^[+]?[0-9\s-]{10,15}$/;

interface EnquiryForm {
  name: string;
  mobile: string;
  subject: string;
  message: string;
}

const initialForm: EnquiryForm = { name: '', mobile: '', subject: 'Product enquiry', message: '' };

export function ContactPage() {
  const [form, setForm] = useState<EnquiryForm>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryForm, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const setField = (key: keyof EnquiryForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof EnquiryForm, string>> = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.mobile.trim()) next.mobile = 'Please enter a mobile number so the store could reply.';
    else if (!MOBILE_PATTERN.test(form.mobile.trim())) next.mobile = 'Please enter a valid mobile number (10–15 digits).';
    if (!form.message.trim()) next.message = 'Please add a short message.';
    else if (form.message.trim().length < 10) next.message = 'Please add a little more detail (at least 10 characters).';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  };

  const resetForm = () => {
    setForm(initialForm);
    setErrors({});
    setSubmitted(false);
  };

  return (
    <main>
      <Seo
        title="Contact"
        description="Contact SLEEK Footwear & Luggage, Nagercoil branch — store details, WhatsApp enquiry and a frontend enquiry-form demonstration."
      />
      <section className="page-hero" aria-label="Contact SLEEK Nagercoil">
        <div className="container">
          <Reveal>
            <Breadcrumbs trail={[{ label: 'Contact' }]} />
            <h1 className="page-hero__title">
              Talk to <em>Nagercoil</em>
            </h1>
            <p className="page-hero__desc">
              Questions about a pair, a bag, or a visit? Message us on WhatsApp for the fastest
              reply — or try the enquiry form demo below. Store details shown are placeholders
              for client verification.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper" aria-label="Contact details and enquiry form">
        <div className="container">
          <div className="visit-grid">
            <div className="visit-info">
              <Reveal>
                <h3>{STORE.brand} {STORE.descriptor} — {STORE.branch}</h3>
                <p>
                  Prefer talking? Call, message, or drop by the showroom. WhatsApp opens with a
                  prefilled message and sends nothing automatically.
                </p>
                <dl className="visit-rows">
                  <div className="visit-row">
                    <dt><MapPin size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />Address</dt>
                    <dd>
                      {STORE.address.line1}
                      <small>{STORE.address.line2} · {STORE.address.note}</small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt><Phone size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />Phone</dt>
                    <dd>
                      <a href={STORE.phone.href}>{STORE.phone.display}</a>
                      <small>{STORE.phone.note}</small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt><Mail size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />Email</dt>
                    <dd>
                      {STORE.email.display}
                      <small>{STORE.email.note}</small>
                    </dd>
                  </div>
                  <div className="visit-row">
                    <dt><Clock3 size={13} strokeWidth={1.8} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />Hours</dt>
                    <dd>
                      {STORE.hours.map((row) => (
                        <span key={row.days} style={{ display: 'block' }}>{row.days}: {row.time}</span>
                      ))}
                      <small>{STORE.hoursNote}</small>
                    </dd>
                  </div>
                </dl>
                <div className="visit-actions">
                  <a className="btn btn--primary" href={generalEnquiryUrl()} target="_blank" rel="noopener noreferrer">
                    <MessageCircle size={15} strokeWidth={1.8} /> WhatsApp the store
                  </a>
                  <Link className="btn btn--ghost" to="/store">
                    Visit the showroom <ArrowRight size={14} strokeWidth={1.8} />
                  </Link>
                </div>
                <p className="demo-tag" style={{ marginTop: 18 }}>
                  WhatsApp (demo): {STORE.whatsapp.display} — {STORE.whatsapp.note}
                </p>
              </Reveal>
            </div>

            <div>
              <Reveal>
                <p className="eyebrow"><span className="section-heading__index">01</span> Enquiry form — demo</p>
                <h2 className="display" style={{ fontSize: 'clamp(30px, 3.4vw, 46px)', marginTop: 10 }}>
                  Send an <em>enquiry</em>
                </h2>
                <p style={{ marginTop: 12, color: 'var(--muted)', lineHeight: 1.75, maxWidth: '52ch' }}>
                  This form is a frontend demonstration only. Submitting shows the expected
                  success experience — nothing is sent, stored or transmitted.
                </p>

                {submitted ? (
                  <motion.div
                    className="enquiry-success"
                    style={{ marginTop: 24 }}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    role="status"
                  >
                    <CheckCircle2 size={34} strokeWidth={1.5} style={{ margin: '0 auto', color: 'var(--accent)' }} aria-hidden="true" />
                    <h3>Thank you, {form.name.trim().split(' ')[0]}.</h3>
                    <p>
                      This is where the success confirmation would appear. In this demo your
                      message was <strong>not sent</strong> and no details were stored. For a real
                      reply today, use WhatsApp (button above) — it opens with your enquiry ready
                      to send.
                    </p>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
                      <a className="btn btn--primary btn--sm" href={generalEnquiryUrl(`${form.message.trim()} (${form.subject})`)} target="_blank" rel="noopener noreferrer">
                        <MessageCircle size={14} strokeWidth={1.8} /> Continue on WhatsApp
                      </a>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={resetForm}>
                        Write another enquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form className="enquiry-form" style={{ marginTop: 24 }} onSubmit={onSubmit} noValidate aria-label="Customer enquiry form demonstration">
                    <div className="enquiry-field">
                      <label htmlFor="enquiry-name">Your name *</label>
                      <input
                        id="enquiry-name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => setField('name', e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
                        placeholder="e.g. Priya Sharma"
                      />
                      {errors.name && <p className="enquiry-error" id="enquiry-name-error" role="alert">{errors.name}</p>}
                    </div>
                    <div className="enquiry-field">
                      <label htmlFor="enquiry-mobile">Mobile number *</label>
                      <input
                        id="enquiry-mobile"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        value={form.mobile}
                        onChange={(e) => setField('mobile', e.target.value)}
                        aria-invalid={Boolean(errors.mobile)}
                        aria-describedby={errors.mobile ? 'enquiry-mobile-error' : undefined}
                        placeholder="98XXX XXXXX"
                      />
                      {errors.mobile && <p className="enquiry-error" id="enquiry-mobile-error" role="alert">{errors.mobile}</p>}
                    </div>
                    <div className="enquiry-field enquiry-field--full">
                      <label htmlFor="enquiry-subject">Enquiry subject</label>
                      <select id="enquiry-subject" value={form.subject} onChange={(e) => setField('subject', e.target.value)}>
                        {SUBJECTS.map((subject) => (
                          <option key={subject} value={subject}>{subject}</option>
                        ))}
                      </select>
                    </div>
                    <div className="enquiry-field enquiry-field--full">
                      <label htmlFor="enquiry-message">Message *</label>
                      <textarea
                        id="enquiry-message"
                        value={form.message}
                        onChange={(e) => setField('message', e.target.value)}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'enquiry-message-error' : undefined}
                        placeholder="Tell us what you're looking for — a product, a size, or a visit…"
                      />
                      {errors.message && <p className="enquiry-error" id="enquiry-message-error" role="alert">{errors.message}</p>}
                    </div>
                    <div className="enquiry-field enquiry-field--full">
                      <button type="submit" className="btn btn--primary btn--block">
                        <Send size={14} strokeWidth={1.8} /> Send enquiry (demo)
                      </button>
                      <p className="demo-tag" style={{ justifyContent: 'center', display: 'flex', textAlign: 'center' }}>
                        <Info size={12} strokeWidth={1.8} aria-hidden="true" style={{ flex: 'none' }} />
                        Demo only — nothing is transmitted or stored. {WHATSAPP_DISCLAIMER}
                      </p>
                    </div>
                  </form>
                )}
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
