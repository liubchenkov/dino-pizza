import { isHTTPError } from "ky";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { refreshAuthTokens } from "./refreshAuthTokens";

const ROTATED_COOKIES = ["sid=new-access; Path=/", "rt=new-refresh; Path=/"];
const CLEARED_COOKIES = [
  "sid=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  "rt=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
];

function responseWithCookies(status: number, setCookies: string[]) {
  return new Response(null, {
    status,
    headers: setCookies.map((value) => ["set-cookie", value]),
  });
}

describe("refreshAuthTokens", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("forwards the browser cookie and user agent to POST /auth/refresh", async () => {
    fetchMock.mockResolvedValue(responseWithCookies(204, ROTATED_COOKIES));

    await refreshAuthTokens({ cookie: "rt=old-refresh", userAgent: "vitest" });

    expect(fetchMock).toHaveBeenCalledOnce();
    const request = fetchMock.mock.calls[0]![0] as Request;
    expect(request.method).toBe("POST");
    expect(new URL(request.url).pathname).toBe("/api/auth/refresh");
    expect(request.headers.get("cookie")).toBe("rt=old-refresh");
    expect(request.headers.get("user-agent")).toBe("vitest");
  });

  it("returns the new cookies when the API rotates the tokens", async () => {
    fetchMock.mockResolvedValue(responseWithCookies(204, ROTATED_COOKIES));

    await expect(
      refreshAuthTokens({ cookie: "rt=old-refresh", userAgent: null }),
    ).resolves.toStrictEqual(ROTATED_COOKIES);
  });

  it("returns the cookie clearing when the API rejects the token", async () => {
    fetchMock.mockResolvedValue(responseWithCookies(401, CLEARED_COOKIES));

    await expect(
      refreshAuthTokens({ cookie: "rt=dead", userAgent: null }),
    ).resolves.toStrictEqual(CLEARED_COOKIES);
  });

  it("throws on a server error", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

    const error: unknown = await refreshAuthTokens({
      cookie: "rt=old-refresh",
      userAgent: null,
    }).catch((caught: unknown) => caught);

    expect(isHTTPError(error) && error.response.status).toBe(500);
  });

  it("throws when the API is unreachable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(
      refreshAuthTokens({ cookie: "rt=old-refresh", userAgent: null }),
    ).rejects.toThrow();
  });
});
