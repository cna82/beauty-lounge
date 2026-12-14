/**
 * Small client bridge for asking the active service worker to drop cached
 * runtime responses (public images) on logout. The page cache only holds the
 * public `/offline` document and hashed static assets contain no user data, so
 * both are kept to preserve the offline experience.
 */
export function requestPwaCacheClear(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

  navigator.serviceWorker.controller?.postMessage({ type: "CLEAR_RUNTIME_CACHES" });
}
