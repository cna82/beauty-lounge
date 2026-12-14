/**
 * Pure PWA helpers. Kept free of browser globals so they can be unit-tested
 * and so `public/sw.js` can mirror the cache rules with confidence.
 */

export type CacheStrategy = "bypass" | "cache-first" | "stale-while-revalidate" | "network-only";

export type CacheStrategyInput = {
  url: string;
  method?: string;
  mode?: string;
  destination?: string;
  /** Anything with a `Headers.get` method (the real `Request` works). */
  headers?: { get(name: string): string | null } | null;
  /** Set to `false` for cross-origin requests; those always bypass the SW. */
  sameOrigin?: boolean;
};

const STATIC_PREFIX = "/_next/static/";
const FONT_PATTERN = /\.(?:woff2?|ttf|otf|eot)$/i;
const IMAGE_PATTERN = /\.(?:png|jpe?g|gif|webp|avif|svg|ico)$/i;
const PRIVATE_PREFIXES = ["/api/", "/sanctum/", "/_next/data/"];

/**
 * Routes that belong to the authenticated panel. The service worker is
 * registered only here, and it must not intercept public-site requests.
 */
export const PANEL_PATH_PREFIXES = ["/admin", "/staff", "/customer", "/login"] as const;

/** True for the panel entry, admin pages and their login flow. */
export function isPanelPath(pathname: string): boolean {
  return PANEL_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Decide how a same-origin GET should be handled.
 *
 * Authenticated data, API responses, RSC payloads and everything that is not a
 * GET bypass the service worker completely. Immutable Next assets are
 * cache-first; public images/icons are stale-while-revalidate; navigations and
 * any other document request are network-only.
 */
export function matchCacheStrategy(input: CacheStrategyInput): CacheStrategy {
  if ((input.method ?? "GET").toUpperCase() !== "GET") return "bypass";
  if (input.sameOrigin === false) return "bypass";

  let url: URL;
  try {
    url = new URL(input.url, "https://app.local");
  } catch {
    return "bypass";
  }

  const path = url.pathname;

  if (PRIVATE_PREFIXES.some((prefix) => path.startsWith(prefix))) return "bypass";
  if (url.searchParams.has("_rsc")) return "bypass";
  if (input.headers?.get("RSC") === "1") return "bypass";

  if (path.startsWith(STATIC_PREFIX)) return "cache-first";
  if (FONT_PATTERN.test(path) || input.destination === "font") return "cache-first";

  if (input.destination === "image" || IMAGE_PATTERN.test(path)) {
    return "stale-while-revalidate";
  }
  if (path.startsWith("/pwa/") || path.startsWith("/og/")) {
    return "stale-while-revalidate";
  }

  return "network-only";
}

/** True when the app is already running as an installed/standalone app. */
export function isStandaloneMode(input: {
  displayModeStandalone?: boolean;
  iosStandalone?: boolean;
}): boolean {
  return Boolean(input.displayModeStandalone || input.iosStandalone);
}

/** Detect iOS Safari (including iPadOS which reports a Mac user agent). */
export function isIosSafari(input: {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}): boolean {
  const ua = input.userAgent.toLowerCase();
  const isIosDevice =
    /iphone|ipad|ipod/.test(ua) ||
    (input.platform === "MacIntel" && (input.maxTouchPoints ?? 0) > 1);

  if (!isIosDevice) return false;
  if (/crios|fxios|edgios|chrome|android/.test(ua)) return false;

  return /safari/.test(ua);
}

/** Timestamp until which the install prompt should stay hidden. */
export function installPromptDismissedUntil(now: number, days: number): number {
  const safeDays = Number.isFinite(days) && days > 0 ? days : 0;

  return now + safeDays * 24 * 60 * 60 * 1000;
}

/** Whether the install card/button should be visible. */
export function shouldShowInstallPrompt(input: {
  now: number;
  dismissedUntil: number;
  standalone: boolean;
  canInstall: boolean;
}): boolean {
  if (input.standalone) return false;
  if (!input.canInstall) return false;

  return !Number.isFinite(input.dismissedUntil) || input.dismissedUntil <= input.now;
}

/** The subset of `BeforeInstallPromptEvent` we use. */
export type BeforeInstallPromptEventLike = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};
