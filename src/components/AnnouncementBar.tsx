import { ArrowRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const STORAGE_KEY = 'sleek-announcement-dismissed-v1';

export function AnnouncementBar() {
  const { announcements } = useStore();
  const barRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const messages = announcements;
  const active = messages[index % messages.length];

  // Rotate messages every 4s; pause on hover/focus or reduced motion.
  React.useEffect(() => {
    if (dismissed || paused || messages.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setIndex((current) => (current + 1) % messages.length), 4000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dismissed, paused, messages.length]);

  // Keep the fixed header offset in sync with the bar's measured height
  // (the bar can wrap taller on narrow screens — a fixed 38px assumption
  // would let it overlap the header and block its buttons).
  React.useEffect(() => {
    if (dismissed) {
      document.body.classList.remove('has-announce');
      document.documentElement.style.setProperty('--announce-h', '0px');
      return;
    }
    const bar = barRef.current;
    const root = document.documentElement;
    const sync = () => {
      const h = bar ? Math.ceil(bar.getBoundingClientRect().height) : 38;
      root.style.setProperty('--announce-h', `${h}px`);
      document.body.classList.add('has-announce');
    };
    sync();
    const observer = typeof ResizeObserver !== 'undefined' && bar ? new ResizeObserver(sync) : null;
    observer?.observe(bar as Element);
    window.addEventListener('resize', sync);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', sync);
      document.body.classList.remove('has-announce');
      root.style.setProperty('--announce-h', '0px');
    };
  }, [dismissed]);

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <motion.div
      ref={barRef}
      className="announce-bar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      role="region"
      aria-label="Promotional announcement"
    >
      <p className="announce-bar__text">
        <span className="announce-bar__badge">SLEEK</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={active.id}
            className="announce-bar__msg"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {active.text}
          </motion.span>
        </AnimatePresence>
      </p>
      {active.ctaTo && active.ctaLabel && (
        <Link to={active.ctaTo} className="announce-bar__cta">
          {active.ctaLabel} <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
        </Link>
      )}
      <button type="button" className="announce-bar__close" onClick={dismiss} aria-label="Dismiss announcement">
        <X size={14} strokeWidth={2} />
      </button>
    </motion.div>
  );
}
