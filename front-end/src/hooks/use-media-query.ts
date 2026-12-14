"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * SSR-safe media query hook. Implemented with `useSyncExternalStore` so the
 * value is read from the browser without a setState-in-effect, and stays in
 * sync when the viewport changes.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", onChange);

      return () => mediaQuery.removeEventListener("change", onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/** True on phone-sized viewports (≤ 640px). */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 640px)");
}
