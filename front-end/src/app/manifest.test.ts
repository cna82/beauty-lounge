import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import manifest from "./manifest";

describe("web app manifest", () => {
  const result = manifest();

  it("is a Persian RTL standalone app that opens the panel", () => {
    expect(result.lang).toBe("fa");
    expect(result.dir).toBe("rtl");
    expect(result.display).toBe("standalone");
    expect(result.start_url).toBe("/admin");
    expect(result.scope).toBe("/");
    expect(result.id).toBe("/");
  });

  it("carries the brand name and colours", () => {
    expect(result.name).toContain("بیوتی لانژ");
    expect(result.short_name).toBe("بیوتی لانژ");
    expect(result.background_color).toBe("#f8fbf8");
    expect(result.theme_color).toBe("#527148");
  });

  it("ships the required install icons", () => {
    const icons = result.icons ?? [];
    const bySize = (size: string) => icons.filter((icon) => icon.sizes === size);

    expect(bySize("192x192")).toHaveLength(1);
    expect(icons.filter((icon) => icon.sizes === "512x512" && icon.purpose === "any")).toHaveLength(
      1,
    );
    expect(icons.some((icon) => icon.purpose === "maskable" && icon.sizes === "512x512")).toBe(
      true,
    );
  });

  it("keeps the generated icon files checked in", () => {
    const files = ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];

    for (const file of files) {
      const bytes = readFileSync(path.resolve(process.cwd(), "public", "pwa", file));

      // PNG signature: these are generated ahead of time and must exist in the
      // repository; `next build` never runs the icon script.
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(bytes.length).toBeGreaterThan(500);
    }
  });

  it("links panel shortcuts", () => {
    const urls = (result.shortcuts ?? []).map((shortcut) => shortcut.url);

    expect(urls).toContain("/admin");
    expect(urls).toContain("/admin/appointments");
    expect(urls).toContain("/admin/visits");
    expect(urls).toContain("/admin/customers");
    expect(urls.every((url) => url.startsWith("/admin"))).toBe(true);
  });
});
