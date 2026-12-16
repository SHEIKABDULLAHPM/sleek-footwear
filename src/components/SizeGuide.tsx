import { Ruler, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';

const FOOTWEAR_ROWS: { uk: string; us: string; eu: string; cm: string }[] = [
  { uk: '3', us: '4', eu: '36', cm: '23.5' },
  { uk: '4', us: '5', eu: '37', cm: '24.2' },
  { uk: '5', us: '6', eu: '38', cm: '24.9' },
  { uk: '6', us: '7', eu: '39', cm: '25.6' },
  { uk: '7', us: '8', eu: '40', cm: '26.3' },
  { uk: '8', us: '9', eu: '41', cm: '27.0' },
  { uk: '9', us: '10', eu: '42', cm: '27.7' },
  { uk: '10', us: '11', eu: '43', cm: '28.4' },
  { uk: '11', us: '12', eu: '44', cm: '29.1' },
  { uk: '12', us: '13', eu: '45', cm: '29.8' },
];

const KIDS_ROWS: { uk: string; us: string; eu: string; cm: string }[] = [
  { uk: '6K', us: '7K', eu: '23', cm: '14.6' },
  { uk: '8K', us: '9K', eu: '26', cm: '16.0' },
  { uk: '10K', us: '11K', eu: '29', cm: '17.8' },
  { uk: '12K', us: '13K', eu: '31', cm: '19.0' },
  { uk: '13K', us: '1Y', eu: '32', cm: '19.8' },
];

/**
 * Reusable demo size guide (spec §7.5). Generic demo conversion chart —
 * labelled as illustrative; brand-specific charts replace it at launch.
 * Bags & luggage products don't use this (their PDP shows capacity/size text).
 */
export function SizeGuide({ open, onClose, kids = false }: { open: boolean; onClose: () => void; kids?: boolean }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  const rows = kids ? KIDS_ROWS : FOOTWEAR_ROWS;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="size-guide-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            className="size-guide"
            role="dialog"
            aria-modal="true"
            aria-label="Size guide"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="size-guide__head">
              <div>
                <p className="eyebrow">Sizing help</p>
                <h2>
                  <Ruler size={20} strokeWidth={1.7} style={{ verticalAlign: -3, marginRight: 8, color: 'var(--accent)' }} aria-hidden="true" />
                  Size guide <em>(demo)</em>
                </h2>
              </div>
              <button type="button" ref={closeRef} className="admin-icon-btn" onClick={onClose} aria-label="Close size guide">
                <X size={17} strokeWidth={1.7} />
              </button>
            </div>
            <div className="size-guide__body" data-lenis-prevent>
              <p>
                Illustrative demo conversion — fit varies by brand and style. When in doubt,
                measure in the evening (feet swell slightly) and confirm with the store on
                WhatsApp before your visit.
              </p>
              <ol>
                <li>Stand barefoot on a sheet of paper and trace your foot.</li>
                <li>Measure from heel to the longest toe in centimetres.</li>
                <li>Match the length below — between sizes, prefer the larger for runners.</li>
              </ol>
              <div className="size-guide__table-wrap">
                <table className="size-guide__table">
                  <thead>
                    <tr><th>UK / India</th><th>US</th><th>EU</th><th>Foot length (cm)</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.uk}>
                        <td>{row.uk}</td><td>{row.us}</td><td>{row.eu}</td><td>{row.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="demo-tag">
                Demo chart only — replace with verified brand sizing at launch. No size is
                marked in/out of stock based on this guide.
              </p>
            </div>
            <div className="size-guide__foot">
              <button type="button" className="btn btn--dark btn--sm" onClick={onClose}>Got it</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
