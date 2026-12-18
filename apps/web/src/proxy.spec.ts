import {
  getRedirectUrl,
  unstable_doesMiddlewareMatch,
} from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { refreshAuthTokens } from "@/features/auth/helpers/refreshAuthTokens";

import { config, proxy } from "./proxy";

// Mocks only the API call: the proxy and refreshSessionCookies run for real.
vi.mock("@/features/auth/helpers/refreshAuthTokens", () => ({
  refreshAuthTokens: vi.fn(),
}));

const refreshAuthTokensMock = vi.mocked(refreshAuthTokens);

const ROTATED_COOKIES = ["sid=new-access; Path=/", "rt=new-refresh; Path=/"];
const CLEARED_COOKIES = [
  "sid=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  "rt=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
];

function pageRequest(path: string, cookie?: string) {
  return new NextRequest(new URL(path, "http://localhost:5173"), {
    headers: cookie ? { cookie } : {},
  });
}

// What the page will see: Next passes overridden request headers to the
// render through these response headers.
function cookieSeenByPage(response: Response) {
  return response.headers.get("x-middleware-request-cookie");
}

describe("proxy", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    refreshAuthTokensMock.mockReset();
  });

  describe("matcher", () => {
    it.each(["/", "/profile", "/login"])("runs on the page %s", (url) => {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
    });

    it.each(["/api/auth/me", "/_next/static/chunk.js", "/logo.svg"])(
      "skips %s",
      (url) => {
        expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
      },
    );
  });

  describe("protected paths", () => {
    it("redirects a guest to login and keeps the requested path", async () => {
      const response = await proxy(pageRequest("/profile/orders?page=2"));

      const redirectUrl = new URL(getRedirectUrl(response)!);
      expect(redirectUrl.pathname).toBe("/login");
      expect(redirectUrl.searchParams.get("next")).toBe(
        "/profile/orders?page=2",
      );
    });

    it("does not treat a path that only starts with the same letters as protected", async () => {
      const response = await proxy(pageRequest("/profiles"));

      expect(getRedirectUrl(response)).toBeNull();
    });

    it("lets a request with an access cookie through", async () => {
      const response = await proxy(pageRequest("/profile", "sid=access"));

      expect(getRedirectUrl(response)).toBeNull();
      expect(refreshAuthTokensMock).not.toHaveBeenCalled();
    });

    it("lets a public page through for a guest", async () => {
      const response = await proxy(pageRequest("/"));

      expect(getRedirectUrl(response)).toBeNull();
      expect(response.headers.getSetCookie()).toStrictEqual([]);
    });
  });

  describe("refresh", () => {
    it("lets a protected page through with the rotated cookies", async () => {
      refreshAuthTokensMock.mockResolvedValue(ROTATED_COOKIES);

      const response = await proxy(pageRequest("/profile", "rt=old-refresh"));

      expect(getRedirectUrl(response)).toBeNull();
      expect(response.headers.getSetCookie()).toStrictEqual(ROTATED_COOKIES);
      expect(cookieSeenByPage(response)).toContain("sid=new-access");
      expect(cookieSeenByPage(response)).toContain("rt=new-refresh");
    });

    it("redirects to login and clears the cookies when the refresh is rejected", async () => {
      refreshAuthTokensMock.mockResolvedValue(CLEARED_COOKIES);

      const response = await proxy(pageRequest("/profile", "rt=dead"));

      expect(new URL(getRedirectUrl(response)!).pathname).toBe("/login");
      expect(response.headers.getSetCookie()).toStrictEqual(CLEARED_COOKIES);
    });

    it("clears the cookies on a public page when the refresh is rejected", async () => {
      refreshAuthTokensMock.mockResolvedValue(CLEARED_COOKIES);

      const response = await proxy(pageRequest("/", "rt=dead"));

      expect(getRedirectUrl(response)).toBeNull();
      expect(response.headers.getSetCookie()).toStrictEqual(CLEARED_COOKIES);
    });

    it("renders a public page as a guest when the API is down", async () => {
      refreshAuthTokensMock.mockRejectedValue(new TypeError("fetch failed"));
      vi.spyOn(console, "error").mockImplementation(() => {});

      const response = await proxy(pageRequest("/", "rt=old-refresh"));

      expect(getRedirectUrl(response)).toBeNull();
      expect(response.headers.getSetCookie()).toStrictEqual([]);
    });
  });
});
