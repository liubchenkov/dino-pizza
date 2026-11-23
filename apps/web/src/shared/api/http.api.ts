import ky, { type AfterResponseHook } from "ky";

import { getHttpStatus } from "./getHttpStatus";

const isBrowser = typeof window !== "undefined";

const prefix = isBrowser
  ? "/api"
  : (process.env.API_URL ?? "http://localhost:3000/api");

const NO_REFRESH_PATHS = ["/auth/refresh", "/auth/login"];

let refreshPromise: Promise<boolean> | undefined;

function refreshTokens() {
  refreshPromise ??= ky
    .post("auth/refresh", { prefix, retry: 0 })
    .then(
      () => true,
      (error: unknown) => {
        if (getHttpStatus(error) === 401) {
          return false;
        }

        throw error;
      },
    )
    .finally(() => {
      refreshPromise = undefined;
    });

  return refreshPromise;
}

const retryAfterRefresh: AfterResponseHook = async ({
  request,
  response,
  retryCount,
}) => {
  if (!isBrowser || response.status !== 401 || retryCount > 0) {
    return;
  }

  const { pathname } = new URL(request.url);

  if (NO_REFRESH_PATHS.some((path) => pathname.endsWith(path))) {
    return;
  }

  if (await refreshTokens()) {
    return ky.retry({ delay: 0 });
  }
};

export const http = ky.create({
  prefix,

  retry: { limit: 1, shouldRetry: () => false },

  hooks: { afterResponse: [retryAfterRefresh] },
});
