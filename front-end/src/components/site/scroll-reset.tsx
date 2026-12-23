"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scrolls the window back to the top on every client-side navigation, so
 * switching between pages always starts at the top of the new page. Uses the
 * native router `scroll` flag when available and falls back to a manual jump.
 */
export function SiteScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
