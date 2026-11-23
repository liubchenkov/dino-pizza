import { isHTTPError } from "ky";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const ORIGIN = "http://localhost:5173";

// A browser resolves the relative "/api" prefix against the page; Node's
// Request does not, so the test does it.
class BrowserRequest extends Request {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(typeof input === "string" ? new URL(input, ORIGIN) : input, init);
  }
}

type Route = (request: Request) => Response | Promise<Response>;

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

function routeRequests(routes: Record<string, Route>) {
  fetchMock.mockImplementation(async (request) => {
    const route = routes[`${request.method} ${new URL(request.url).pathname}`];

    if (!route) {
      throw new Error(`Unexpected request ${request.method} ${request.url}`);
    }

    return route(request);
  });
}

function calledPaths() {
  return fetchMock.mock.calls.map(
    ([request]) => `${request.method} ${new URL(request.url).pathname}`,
  );
}

const ok = () => Response.json({ id: "user-1" });
const unauthorized = () => new Response(null, { status: 401 });
const noContent = () => new Response(null, { status: 204 });

// http.api reads `window` at import time, so every test imports a fresh copy
// (this also resets the shared refresh promise between tests).
async function importHttp({ browser }: { browser: boolean }) {
  vi.resetModules();

  if (browser) {
    vi.stubGlobal("window", {});
    vi.stubGlobal("Request", BrowserRequest);
  }

  vi.stubGlobal("fetch", fetchMock);
  const { http } = await import("./http.api");
  return http;
}

async function statusOf(promise: Promise<unknown>) {
  const error: unknown = await promise.catch((caught: unknown) => caught);
  return isHTTPError(error) ? error.response.status : error;
}

describe("http (browser)", () => {
  // The API rejects the access cookie until a refresh has happened.
  let refreshed: boolean;

  const meRoute: Route = () => (refreshed ? ok() : unauthorized());

  beforeEach(() => {
    refreshed = false;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("refreshes on a 401 and retries the request once", async () => {
    routeRequests({
      "GET /api/auth/me": meRoute,
      "POST /api/auth/refresh": () => {
        refreshed = true;
        return noContent();
      },
    });
    const http = await importHttp({ browser: true });

    await expect(http.get("auth/me").json()).resolves.toStrictEqual({
      id: "user-1",
    });
    expect(calledPaths()).toStrictEqual([
      "GET /api/auth/me",
      "POST /api/auth/refresh",
      "GET /api/auth/me",
    ]);
  });

  it("shares one refresh between parallel 401s", async () => {
    let finishRefresh!: () => void;
    const refreshDone = new Promise<void>((resolve) => {
      finishRefresh = resolve;
    });
    routeRequests({
      "GET /api/auth/me": meRoute,
      "GET /api/orders": meRoute,
      "POST /api/auth/refresh": async () => {
        await refreshDone;
        refreshed = true;
        return noContent();
      },
    });
    const http = await importHttp({ browser: true });

    const requests = Promise.all([
      http.get("auth/me").json(),
      http.get("orders").json(),
    ]);
    await vi.waitFor(() =>
      expect(calledPaths()).toContain("POST /api/auth/refresh"),
    );
    finishRefresh();
    await requests;

    expect(
      calledPaths().filter((path) => path === "POST /api/auth/refresh"),
    ).toHaveLength(1);
  });

  it("starts a new refresh for a 401 after the previous one settled", async () => {
    let meCalls = 0;
    routeRequests({
      // 401, 200, then 401 again (the next access token expired), then 200.
      "GET /api/auth/me": () => (++meCalls % 2 === 1 ? unauthorized() : ok()),
      "POST /api/auth/refresh": noContent,
    });
    const http = await importHttp({ browser: true });

    await http.get("auth/me").json();
    await http.get("auth/me").json();

    expect(
      calledPaths().filter((path) => path === "POST /api/auth/refresh"),
    ).toHaveLength(2);
  });

  it("returns the original 401 when the refresh is rejected", async () => {
    routeRequests({
      "GET /api/auth/me": unauthorized,
      "POST /api/auth/refresh": unauthorized,
    });
    const http = await importHttp({ browser: true });

    await expect(statusOf(http.get("auth/me"))).resolves.toBe(401);
    expect(calledPaths()).toStrictEqual([
      "GET /api/auth/me",
      "POST /api/auth/refresh",
    ]);
  });

  it("does not refresh twice when the retried request gets 401 again", async () => {
    routeRequests({
      "GET /api/auth/me": unauthorized,
      "POST /api/auth/refresh": noContent,
    });
    const http = await importHttp({ browser: true });

    await expect(statusOf(http.get("auth/me"))).resolves.toBe(401);
    expect(calledPaths()).toStrictEqual([
      "GET /api/auth/me",
      "POST /api/auth/refresh",
      "GET /api/auth/me",
    ]);
  });

  it("does not refresh on a wrong password", async () => {
    routeRequests({ "POST /api/auth/login": unauthorized });
    const http = await importHttp({ browser: true });

    await expect(statusOf(http.post("auth/login"))).resolves.toBe(401);
    expect(calledPaths()).toStrictEqual(["POST /api/auth/login"]);
  });

  it("does not retry other errors", async () => {
    routeRequests({
      "GET /api/auth/me": () => new Response(null, { status: 500 }),
    });
    const http = await importHttp({ browser: true });

    await expect(statusOf(http.get("auth/me"))).resolves.toBe(500);
    expect(calledPaths()).toStrictEqual(["GET /api/auth/me"]);
  });
});

describe("http (server)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("does not refresh: the proxy already did", async () => {
    routeRequests({ "GET /api/auth/me": unauthorized });
    const http = await importHttp({ browser: false });

    await expect(statusOf(http.get("auth/me"))).resolves.toBe(401);
    expect(calledPaths()).toStrictEqual(["GET /api/auth/me"]);
  });
});
