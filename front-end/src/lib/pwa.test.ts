import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { pwaConfig } from "@/config/pwa";
import {
  installPromptDismissedUntil,
  isIosSafari,
  isPanelPath,
  isStandaloneMode,
  matchCacheStrategy,
  shouldShowInstallPrompt,
} from "./pwa";

describe("matchCacheStrategy", () => {
  it("bypasses non-GET requests", () => {
    expect(matchCacheStrategy({ url: "/api/v1/health", method: "POST" })).toBe("bypass");
  });

  it("bypasses cross-origin requests", () => {
    expect(
      matchCacheStrategy({ url: "https://cdn.example.com/photo.png", sameOrigin: false }),
    ).toBe("bypass");
  });

  it("never caches API, Sanctum or RSC payloads", () => {
    expect(matchCacheStrategy({ url: "/api/v1/customers" })).toBe("bypass");
    expect(matchCacheStrategy({ url: "/sanctum/csrf-cookie" })).toBe("bypass");
    expect(matchCacheStrategy({ url: "/_next/data/abc/page.json" })).toBe("bypass");
    expect(matchCacheStrategy({ url: "/admin?_rsc=1" })).toBe("bypass");
    expect(
      matchCacheStrategy({
        url: "/admin",
        headers: { get: (name) => (name === "RSC" ? "1" : null) },
      }),
    ).toBe("bypass");
  });

  it("caches immutable Next assets and fonts first", () => {
    expect(matchCacheStrategy({ url: "/_next/static/chunks/main-123.js" })).toBe("cache-first");
    expect(matchCacheStrategy({ url: "/_next/static/media/vazirmatn.woff2" })).toBe("cache-first");
    expect(matchCacheStrategy({ url: "/fonts/custom.woff", destination: "font" })).toBe(
      "cache-first",
    );
  });

  it("uses stale-while-revalidate for public images", () => {
    expect(matchCacheStrategy({ url: "/pwa/icon-192.png" })).toBe("stale-while-revalidate");
    expect(matchCacheStrategy({ url: "/og/og-image.png" })).toBe("stale-while-revalidate");
    expect(matchCacheStrategy({ url: "/uploads/photo.webp" })).toBe("stale-while-revalidate");
    expect(matchCacheStrategy({ url: "/media/hero", destination: "image" })).toBe(
      "stale-while-revalidate",
    );
  });

  it("keeps documents and everything else network-only", () => {
    expect(matchCacheStrategy({ url: "/" })).toBe("network-only");
    expect(matchCacheStrategy({ url: "/admin/customers" })).toBe("network-only");
    expect(matchCacheStrategy({ url: "/manifest.webmanifest" })).toBe("network-only");
  });

  it("keeps the hand-written worker aligned with the shared rules", () => {
    const worker = readFileSync(path.resolve(process.cwd(), "public", "sw.js"), "utf8");

    expect(worker).toContain(`const SW_VERSION = "${pwaConfig.cacheVersion}";`);
    expect(worker).toContain('const PRIVATE_PREFIXES = ["/api/", "/sanctum/", "/_next/data/"];');
    expect(worker).toContain('const PANEL_PREFIXES = ["/admin", "/staff", "/customer", "/login"];');
    expect(worker).toContain('const OFFLINE_URL = "/offline";');
  });
});

describe("panel path detection", () => {
  it("recognises the panel entry and its nested routes", () => {
    expect(isPanelPath("/admin")).toBe(true);
    expect(isPanelPath("/admin/customers/1/edit")).toBe(true);
    expect(isPanelPath("/login")).toBe(true);
    expect(isPanelPath("/staff")).toBe(true);
    expect(isPanelPath("/customer")).toBe(true);
  });

  it("does not treat the public showcase as panel", () => {
    expect(isPanelPath("/")).toBe(false);
    expect(isPanelPath("/services")).toBe(false);
    expect(isPanelPath("/administrator")).toBe(false);
    expect(isPanelPath("/login-help")).toBe(false);
  });
});

describe("install prompt helpers", () => {
  it("detects standalone mode", () => {
    expect(isStandaloneMode({})).toBe(false);
    expect(isStandaloneMode({ displayModeStandalone: true })).toBe(true);
    expect(isStandaloneMode({ iosStandalone: true })).toBe(true);
  });

  it("detects iOS Safari but not iOS browsers with their own engine", () => {
    expect(
      isIosSafari({
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      }),
    ).toBe(true);
    expect(
      isIosSafari({
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) CriOS/120.0 Mobile/15E148 Safari/604.1",
      }),
    ).toBe(false);
    expect(
      isIosSafari({
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
        platform: "MacIntel",
        maxTouchPoints: 5,
      }),
    ).toBe(true);
    expect(
      isIosSafari({
        userAgent:
          "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36",
      }),
    ).toBe(false);
  });

  it("calculates the dismissal window", () => {
    const now = Date.UTC(2026, 0, 1);
    expect(installPromptDismissedUntil(now, 14)).toBe(now + 14 * 24 * 60 * 60 * 1000);
    expect(installPromptDismissedUntil(now, 0)).toBe(now);
  });

  it("hides the prompt in standalone, without an install event, or after dismissal", () => {
    const now = 1_000;
    expect(
      shouldShowInstallPrompt({ now, dismissedUntil: 0, standalone: true, canInstall: true }),
    ).toBe(false);
    expect(
      shouldShowInstallPrompt({ now, dismissedUntil: 0, standalone: false, canInstall: false }),
    ).toBe(false);
    expect(
      shouldShowInstallPrompt({
        now,
        dismissedUntil: now + 1,
        standalone: false,
        canInstall: true,
      }),
    ).toBe(false);
    expect(
      shouldShowInstallPrompt({
        now,
        dismissedUntil: now - 1,
        standalone: false,
        canInstall: true,
      }),
    ).toBe(true);
  });
});
