/* eslint-disable no-undef */
/**
 * Beauty Lounge service worker.
 *
 * Hand-written, dependency-free, and deliberately small: Next.js 16 builds
 * with Turbopack, and a plain worker is the lowest-risk option (no webpack
 * plugin, no extra build step, no bundle to keep in sync).
 *
 * Security rules (do not relax):
 *  - only same-origin GET requests are handled;
 *  - `/api/*`, `/sanctum/*`, `/_next/data/*` and RSC payloads always go to the
 *    network and are never cached;
 *  - HTML documents are network-only, so authenticated panel HTML is never
 *    stored. The only HTML we keep is the public `/offline` fallback.
 *
 * Cache rules mirror `src/lib/pwa.ts` (unit-tested by vitest).
 */

const SW_VERSION = "v1";
const STATIC_CACHE = `bl-static-${SW_VERSION}`;
const IMAGE_CACHE = `bl-images-${SW_VERSION}`;
const PAGE_CACHE = `bl-pages-${SW_VERSION}`;

const OFFLINE_URL = "/offline";
const PRECACHE_ASSETS = ["/icon.svg", "/pwa/icon-192.png", "/pwa/icon-512.png"];
const IMAGE_CACHE_MAX_ENTRIES = 80;
const IMAGE_CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const PANEL_PREFIXES = ["/admin", "/staff", "/customer", "/login"];
const PRIVATE_PREFIXES = ["/api/", "/sanctum/", "/_next/data/"];
const FONT_PATTERN = /\.(?:woff2?|ttf|otf|eot)$/i;
const IMAGE_PATTERN = /\.(?:png|jpe?g|gif|webp|avif|svg|ico)$/i;

function isPanelPath(pathname) {
  return PANEL_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/* ------------------------------------------------------------------ */
/*  Install: precache the offline shell and the public icons.         */
/* ------------------------------------------------------------------ */

self.addEventListener("install", (event) => {
  event.waitUntil(precache());
});

async function precache() {
  const pageCache = await caches.open(PAGE_CACHE);
  const staticCache = await caches.open(STATIC_CACHE);

  try {
    const response = await fetch(OFFLINE_URL, { cache: "reload" });

    if (response.ok && (response.headers.get("content-type") || "").includes("text/html")) {
      await pageCache.put(OFFLINE_URL, response.clone());
      await precacheDocumentAssets(response, staticCache);
    }
  } catch {
    // Offline at install time: the inline fallback below still works.
  }

  await Promise.all(
    PRECACHE_ASSETS.map(async (url) => {
      try {
        await staticCache.add(new Request(url, { cache: "reload" }));
      } catch {
        // A single missing asset must not block the worker install.
      }
    }),
  );
}

/** Cache the hashed CSS/JS/font files referenced by the offline document. */
async function precacheDocumentAssets(response, staticCache) {
  const html = await response.text();
  const urls = new Set();
  const attributePattern = /(?:href|src)="([^"]+)"/g;
  let match;

  while ((match = attributePattern.exec(html)) !== null) {
    const url = match[1];

    if (url.startsWith("/_next/static/")) {
      urls.add(url);
    }
  }

  await Promise.all(
    [...urls].map(async (url) => {
      try {
        await staticCache.add(new Request(url, { cache: "reload" }));
      } catch {
        // Best effort only.
      }
    }),
  );
}

/* ------------------------------------------------------------------ */
/*  Activate: drop caches from older versions.                        */
/* ------------------------------------------------------------------ */

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const current = new Set([STATIC_CACHE, IMAGE_CACHE, PAGE_CACHE]);
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter((key) => key.startsWith("bl-") && !current.has(key))
          .map((key) => caches.delete(key)),
      );

      await self.clients.claim();
    })(),
  );
});

/* ------------------------------------------------------------------ */
/*  Fetch routing                                                     */
/* ------------------------------------------------------------------ */

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;

  // Public-site navigations and images are left entirely to the browser. The
  // worker may still be registered from a previous panel visit, but it must
  // not change the showcase's behaviour.
  if (request.mode === "navigate") {
    if (!isPanelPath(path) && path !== OFFLINE_URL) return;

    // Panel documents: network only, with the offline page as fallback.
    event.respondWith(networkOnlyWithOfflineFallback(request));
    return;
  }

  const isSharedStatic = path.startsWith("/_next/static/");

  if (!isPanelPath(path) && path !== OFFLINE_URL && !isSharedStatic) return;

  const strategy = matchCacheStrategy(request, url);

  if (strategy === "cache-first") {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (strategy === "stale-while-revalidate") {
    event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE));
  }

  // "network-only" and "bypass": let the browser talk to the network directly.
});

function matchCacheStrategy(request, url) {
  const path = url.pathname;

  if (PRIVATE_PREFIXES.some((prefix) => path.startsWith(prefix))) return "bypass";
  if (url.searchParams.has("_rsc")) return "bypass";
  if (request.headers.get("RSC") === "1") return "bypass";

  if (path.startsWith("/_next/static/")) return "cache-first";
  if (FONT_PATTERN.test(path) || request.destination === "font") return "cache-first";

  if (request.destination === "image" || IMAGE_PATTERN.test(path)) {
    return "stale-while-revalidate";
  }
  if (path.startsWith("/pwa/") || path.startsWith("/og/")) {
    return "stale-while-revalidate";
  }

  return "network-only";
}

/* ------------------------------------------------------------------ */
/*  Strategies                                                        */
/* ------------------------------------------------------------------ */

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  if (cached) return cached;

  const response = await fetch(request);

  if (response.ok && response.type === "basic") {
    cache.put(request, response.clone()).catch(() => {});
  }

  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const freshEnough = cached && !isExpired(cached);

  const networkResponse = fetch(request)
    .then(async (response) => {
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
        await trimCache(cacheName, IMAGE_CACHE_MAX_ENTRIES);
      }

      return response;
    })
    .catch(() => undefined);

  if (freshEnough) return cached;

  const response = await networkResponse;
  if (response) return response;

  if (cached) return cached;

  return new Response("", { status: 504, statusText: "Offline" });
}

async function networkOnlyWithOfflineFallback(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(PAGE_CACHE);
    const cached = await cache.match(OFFLINE_URL);

    if (cached) return cached;

    return new Response(
      '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>بدون اتصال</title><body style="font-family:Tahoma,sans-serif;padding:2rem;text-align:center"><h1>اتصال اینترنت برقرار نیست</h1><p>پس از برقراری اتصال دوباره تلاش کنید.</p></body></html>',
      {
        status: 503,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      },
    );
  }
}

/* ------------------------------------------------------------------ */
/*  Cache housekeeping                                                */
/* ------------------------------------------------------------------ */

function isExpired(response) {
  const date = Date.parse(response.headers.get("date") || "");

  if (!Number.isFinite(date)) return false;

  return Date.now() - date > IMAGE_CACHE_MAX_AGE_MS;
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();

  if (keys.length <= maxEntries) return;

  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

async function clearRuntimeCaches() {
  const keys = await caches.keys();
  // Only the image cache can contain responses fetched during a session. The
  // page cache holds the public `/offline` document and the static cache holds
  // content-hashed public assets; neither contains authenticated data, so they
  // are kept to preserve the offline experience after logout.
  const runtime = keys.filter((key) => key === IMAGE_CACHE || key.startsWith("bl-images-"));

  await Promise.all(runtime.map((key) => caches.delete(key)));
}

/* ------------------------------------------------------------------ */
/*  Messages from the app                                             */
/* ------------------------------------------------------------------ */

self.addEventListener("message", (event) => {
  const data = event.data;

  if (!data || typeof data !== "object") return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (data.type === "CLEAR_RUNTIME_CACHES") {
    event.waitUntil(clearRuntimeCaches());
  }
});
