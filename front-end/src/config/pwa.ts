/**
 * PWA identity and runtime constants.
 *
 * Colours are taken from the existing brand tokens: the sage anchor is
 * documented in `globals.css` (`#527148`) and the light/dark viewport values
 * are the ones already used by the root layout. The installed app launches
 * directly into the panel (`/admin`), so the splash background matches the
 * panel's light surface.
 */
export const pwaConfig = {
  /** Light browser chrome (matches the root layout viewport) */
  viewportLightColor: "#f8fbf8",
  /** Dark browser chrome (matches the root layout viewport) */
  viewportDarkColor: "#0b1209",
  /** Installed-app splash background (panel light surface). */
  manifestBackgroundColor: "#f8fbf8",
  /** Sage brand anchor used for the manifest / Android status bar. */
  themeColor: "#527148",
  /** The installed app opens the panel, not the public showcase. */
  startUrl: "/admin",
  scope: "/",
  offlineUrl: "/offline",
  serviceWorkerPath: "/sw.js",
  /** Cache namespace version. Bump together with `public/sw.js`. */
  cacheVersion: "v1",
  /** How long the install card stays hidden after the user dismisses it. */
  installDismissDays: 14,
  installDismissStorageKey: "bl:pwa-install-dismissed-until",
} as const;
