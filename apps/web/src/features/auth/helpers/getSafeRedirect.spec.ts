import { describe, expect, it } from "vitest";

import { ROUTES } from "@/shared/config/routes.config";

import { getSafeRedirect } from "./getSafeRedirect";

describe("getSafeRedirect", () => {
  it.each([
    ["/profile", "/profile"],
    ["/profile?tab=orders#top", "/profile?tab=orders#top"],
    ["/a/../profile", "/profile"],
  ])("keeps the internal path %s", (path, expected) => {
    expect(getSafeRedirect(path)).toBe(expected);
  });

  it.each([
    ["no value", null],
    ["an empty string", ""],
    ["a relative path", "profile"],
    ["an absolute URL", "https://evil.com/phish"],
    ["a protocol-relative URL", "//evil.com/phish"],
    ["a backslash the browser reads as a slash", "/\\evil.com/phish"],
    ["a tab the browser strips", "/\t/evil.com/phish"],
    ["a newline the browser strips", "/\n/evil.com/phish"],
  ])("falls back to home for %s", (_, path) => {
    expect(getSafeRedirect(path)).toBe(ROUTES.home);
  });
});
