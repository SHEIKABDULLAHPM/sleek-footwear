import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { setLenisInstance } from './lenisRef';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Lenis smooth scrolling, kept in sync with GSAP ScrollTrigger.
 * Disabled for reduced-motion users (native scroll + CSS media query).
 * Pauses while a drawer/modal locks body scroll.
 */
export function useLenis(): void {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    setLenisInstance(lenis);

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number): void => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const syncLock = (): void => {
      if (document.body.classList.contains('no-scroll')) lenis.stop();
      else lenis.start();
    };
    syncLock();
    const observer = new MutationObserver(syncLock);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    const refresh = (): number => window.setTimeout(() => ScrollTrigger.refresh(), 350);
    const refreshTimer = refresh();
    window.addEventListener('load', refresh);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('load', refresh);
      observer.disconnect();
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenisInstance(null);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);
}
