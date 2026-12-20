'use client';

import { useEffect, useState } from 'react';

/**
 * Returns true while the page is scrolled down past a threshold.
 * Scrolling back up or returning near the top shows the bar again.
 */
export function useHideOnScroll(threshold = 72, delta = 6): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const diff = y - lastY;
      if (y < threshold) {
        setHidden(false);
      } else if (Math.abs(diff) >= delta) {
        setHidden(diff > 0);
      }
      lastY = y;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, delta]);

  return hidden;
}
