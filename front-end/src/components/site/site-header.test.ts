import { describe, expect, it } from "vitest";
import { isActivePath } from "./site-header";

describe("isActivePath", () => {
  it("highlights home only on the exact root path", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/services", "/")).toBe(false);
  });

  it("highlights a section and its children", () => {
    expect(isActivePath("/services", "/services")).toBe(true);
    expect(isActivePath("/services/laser-hair-removal", "/services")).toBe(true);
  });

  it("does not match sibling prefixes", () => {
    expect(isActivePath("/teamwork", "/team")).toBe(false);
    expect(isActivePath("/blogger", "/blog")).toBe(false);
  });
});
