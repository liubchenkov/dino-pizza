import "server-only";
import type { NextRequest } from "next/server";

import { REFRESH_COOKIE_NAME, SESSION_COOKIE_NAME } from "../auth.constants";
import { refreshAuthTokens } from "./refreshAuthTokens";

function shouldRefreshTokens(request: NextRequest) {
  return (
    !request.cookies.has(SESSION_COOKIE_NAME) &&
    request.cookies.has(REFRESH_COOKIE_NAME)
  );
}

// Mirrors the browser, so this render sees what the next request will send.
// An empty value is how the API clears a cookie (Express res.clearCookie).
function applySetCookiesToRequest(request: NextRequest, setCookies: string[]) {
  for (const setCookie of setCookies) {
    const [pair = ""] = setCookie.split(";");
    const separatorIndex = pair.indexOf("=");
    const name = pair.slice(0, separatorIndex);
    const value = decodeURIComponent(pair.slice(separatorIndex + 1));
    if (value === "") {
      request.cookies.delete(name);
    } else {
      request.cookies.set(name, value);
    }
  }
}

export async function refreshSessionCookies(
  request: NextRequest,
): Promise<string[]> {
  if (!shouldRefreshTokens(request)) {
    return [];
  }

  let setCookies: string[];

  try {
    setCookies = await refreshAuthTokens({
      cookie: request.headers.get("cookie") ?? "",
      userAgent: request.headers.get("user-agent"),
    });
  } catch (error) {
    console.error("Token refresh failed", error);
    return [];
  }

  applySetCookiesToRequest(request, setCookies);

  return setCookies;
}
