import { useEffect, useRef, useState } from 'react';

/**
 * A flag for something that waits: raised only after `delay`, so a fast answer
 * shows nothing, and then held for at least `hold`, so it never flashes.
 */
export function useDelayedFlag(active: boolean, { delay = 100, hold = 500 } = {}): boolean {
  const [shown, setShown] = useState(false);
  const since = useRef(0);

  useEffect(() => {
    if (active === shown) return;
    const wait = active ? delay : Math.max(0, since.current + hold - performance.now());
    const timer = setTimeout(() => {
      since.current = performance.now();
      setShown(active);
    }, wait);
    return () => clearTimeout(timer);
  }, [active, shown, delay, hold]);

  return shown;
}
