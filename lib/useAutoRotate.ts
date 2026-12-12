import { RefObject, useEffect, useState } from 'react';

interface AutoRotateOptions {
  count: number;
  intervalMs: number;
  /** Rotation only runs while this element is on screen. */
  containerRef: RefObject<HTMLElement | null>;
}

function useInView(containerRef: RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [containerRef]);

  return inView;
}

/**
 * Steps through `count` slides on a timer, leaving the transition to the caller.
 * Pauses while off screen or while `setPaused(true)` is in effect, and never
 * starts for visitors who prefer reduced motion (they still get `goTo`).
 */
export function useAutoRotate({ count, intervalMs, containerRef }: AutoRotateOptions) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const inView = useInView(containerRef);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (paused || !inView || count < 2 || reducedMotion) return;

    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, inView, count, intervalMs]);

  return { index, goTo: setIndex, setPaused };
}
