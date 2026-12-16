import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollToElement, scrollToTopImmediate } from '../lib/lenisRef';

/** Reset scroll on route change and honour in-page hash links once painted. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          scrollToElement(target);
        } else {
          scrollToTopImmediate();
        }
      }, 90);
      return () => window.clearTimeout(timer);
    }
    scrollToTopImmediate();
  }, [pathname, hash]);

  return null;
}
