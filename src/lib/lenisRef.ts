import type Lenis from 'lenis';

let instance: Lenis | null = null;

export const setLenisInstance = (lenis: Lenis | null): void => {
  instance = lenis;
};

export const getLenisInstance = (): Lenis | null => instance;

export const scrollToTopImmediate = (): void => {
  if (instance) {
    instance.scrollTo(0, { immediate: true, force: true });
  }
  window.scrollTo({ top: 0, left: 0 });
};

export const scrollToElement = (element: HTMLElement): void => {
  if (instance) {
    instance.scrollTo(element, { offset: -80, duration: 1.1 });
    return;
  }
  element.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
