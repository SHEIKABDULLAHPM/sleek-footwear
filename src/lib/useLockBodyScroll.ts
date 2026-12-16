import { useEffect } from 'react';

let lockCount = 0;

/** Lock page scrolling while a drawer, overlay or modal is open. */
export function useLockBodyScroll(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    lockCount += 1;
    document.body.classList.add('no-scroll');
    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) document.body.classList.remove('no-scroll');
    };
  }, [locked]);
}
