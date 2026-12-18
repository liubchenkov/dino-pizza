import { queryOptions } from "@tanstack/react-query";

import { getHttpStatus } from "@/shared/api/getHttpStatus";

import type { User } from "../auth.types";
import { authApi } from "./auth.api";

export const AUTH_QUERIES = {
  all: () => ["auth"] as const,

  me: () =>
    queryOptions({
      queryKey: [...AUTH_QUERIES.all(), "me"] as const,
      queryFn: async (): Promise<User | null> => {
        try {
          return await authApi.me();
        } catch (error) {
          if (getHttpStatus(error) === 401) {
            return null;
          }

          throw error;
        }
      },
    }),
};
