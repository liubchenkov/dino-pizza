import { describe, expect, it } from "vitest";

import { getLoginHref } from "./getLoginHref";

describe("getLoginHref", () => {
  it("puts the page to return to into the redirect param", () => {
    expect(getLoginHref("/")).toBe("/login?next=%2F");
  });

  it("encodes the query of the page to return to", () => {
    expect(getLoginHref("/profile?tab=orders")).toBe(
      "/login?next=%2Fprofile%3Ftab%3Dorders",
    );
  });
});
