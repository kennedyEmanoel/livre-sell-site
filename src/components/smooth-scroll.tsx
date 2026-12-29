'use client';

import { useEffect } from 'react';
import 'lenis/dist/lenis.css';

/** Rolagem suave com a roda do mouse. No toque, vale a rolagem do aparelho. */
export function SmoothScroll() {
  useEffect(() => {
    const wanted = matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    if (!wanted.matches) return;

    let stop = () => {};
    let cancelled = false;
    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ autoRaf: true });
      stop = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return null;
}
