import { useEffect, useRef } from 'react';
export function useActiveTimer() {
  const elapsed = useRef(0);
  const activeSince = useRef<number | null>(null);
  useEffect(() => {
    activeSince.current = document.hidden ? null : performance.now();
    const visibility = () => {
      if (activeSince.current !== null)
        elapsed.current += performance.now() - activeSince.current;
      activeSince.current = document.hidden ? null : performance.now();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);
  return {
    seconds: () =>
      Math.min(
        600,
        Math.max(
          1,
          Math.round(
            (elapsed.current +
              (activeSince.current === null
                ? 0
                : performance.now() - activeSince.current)) /
              1000,
          ),
        ),
      ),
    reset: () => {
      elapsed.current = 0;
      activeSince.current = document.hidden ? null : performance.now();
    },
    pause: () => {
      if (activeSince.current !== null)
        elapsed.current += performance.now() - activeSince.current;
      activeSince.current = null;
    },
  };
}
