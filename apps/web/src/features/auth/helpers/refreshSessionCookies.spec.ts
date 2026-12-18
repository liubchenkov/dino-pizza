import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { refreshAuthTokens } from "./refreshAuthTokens";
import { refreshSessionCookies } from "./refreshSessionCookies";

vi.mock("./refreshAuthTokens", () => ({ refreshAuthTokens: vi.fn() }));

const refreshAuthTokensMock = vi.mocked(refreshAuthTokens);

const ROTATED_COOKIES = [
  "sid=new-access; Path=/; HttpOnly",
  "rt=new-refresh; Path=/; HttpOnly",
];
const CLEARED_COOKIES = [
  "sid=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  "rt=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
];

function requestWithCookie(cookie: string) {
  return new NextRequest("http://localhost:5173/profile", {
    headers: { cookie, "user-agent": "vitest" },
  });
}

describe("refreshSessionCookies", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    refreshAuthTokensMock.mockReset();
  });

  it("does nothing while the access cookie is alive", async () => {
    const request = requestWithCookie("sid=access; rt=refresh");

    await expect(refreshSessionCookies(request)).resolves.toStrictEqual([]);
    expect(refreshAuthTokensMock).not.toHaveBeenCalled();
  });

  it("does nothing for a guest without a refresh cookie", async () => {
    const request = requestWithCookie("theme=dark");

    await expect(refreshSessionCookies(request)).resolves.toStrictEqual([]);
    expect(refreshAuthTokensMock).not.toHaveBeenCalled();
  });

  it("passes the request cookie and user agent to the refresh", async () => {
    refreshAuthTokensMock.mockResolvedValue(ROTATED_COOKIES);

    await refreshSessionCookies(requestWithCookie("rt=old-refresh"));

    expect(refreshAuthTokensMock).toHaveBeenCalledWith({
      cookie: "rt=old-refresh",
      userAgent: "vitest",
    });
  });

  it("puts the rotated cookies on the request and returns them for the browser", async () => {
    refreshAuthTokensMock.mockResolvedValue(ROTATED_COOKIES);
    const request = requestWithCookie("rt=old-refresh");

    const setCookies = await refreshSessionCookies(request);

    expect(setCookies).toStrictEqual(ROTATED_COOKIES);
    expect(request.cookies.get("sid")?.value).toBe("new-access");
    expect(request.cookies.get("rt")?.value).toBe("new-refresh");
  });

  // A parallel refresh that lost the race: the winner already set the new rt.
  it("keeps the refresh cookie when the API sends only a new access cookie", async () => {
    refreshAuthTokensMock.mockResolvedValue(["sid=new-access; Path=/"]);
    const request = requestWithCookie("rt=old-refresh");

    await refreshSessionCookies(request);

    expect(request.cookies.get("sid")?.value).toBe("new-access");
    expect(request.cookies.get("rt")?.value).toBe("old-refresh");
  });

  it("drops the dead refresh cookie and returns the clearing for the browser", async () => {
    refreshAuthTokensMock.mockResolvedValue(CLEARED_COOKIES);
    const request = requestWithCookie("rt=dead");

    const setCookies = await refreshSessionCookies(request);

    expect(setCookies).toStrictEqual(CLEARED_COOKIES);
    expect(request.cookies.has("rt")).toBe(false);
    // An empty sid would still count as "signed in" for the proxy check.
    expect(request.cookies.has("sid")).toBe(false);
  });

  it("renders as a guest when the API is down", async () => {
    refreshAuthTokensMock.mockRejectedValue(new TypeError("fetch failed"));
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const request = requestWithCookie("rt=old-refresh");

    await expect(refreshSessionCookies(request)).resolves.toStrictEqual([]);
    expect(request.cookies.has("sid")).toBe(false);
    expect(consoleError).toHaveBeenCalled();
  });
});
