import "server-only";
import { isHTTPError } from "ky";

import { http } from "@/shared/api/http.api";

import { AuthApi } from "../api/auth.api";

interface RefreshAuthTokensParams {
  cookie: string;
  userAgent: string | null;
}

export async function refreshAuthTokens({
  cookie,
  userAgent,
}: RefreshAuthTokensParams): Promise<string[]> {
  const authApi = new AuthApi(
    http.extend({
      headers: { cookie, "user-agent": userAgent ?? undefined },
    }),
  );

  try {
    const response = await authApi.refresh();
    return response.headers.getSetCookie();
  } catch (error) {
    // A 401 carries the cookie clearing: the browser must drop the dead rt.
    if (isHTTPError(error) && error.response.status === 401) {
      return error.response.headers.getSetCookie();
    }

    throw error;
  }
}
