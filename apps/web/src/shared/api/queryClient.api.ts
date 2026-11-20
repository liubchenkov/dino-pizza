import { isServer, QueryClient } from "@tanstack/react-query";

import { getHttpStatus } from "./getHttpStatus";

const MAX_RETRIES = 2;

function shouldRetry(failureCount: number, error: unknown) {
  const status = getHttpStatus(error);

  // 4xx — ошибка запроса, повтор не поможет. Повторяем только 5xx и сбои сети.
  if (status !== undefined && status < 500) {
    return false;
  }

  return failureCount < MAX_RETRIES;
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (isServer) {
    return createQueryClient();
  }

  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}
