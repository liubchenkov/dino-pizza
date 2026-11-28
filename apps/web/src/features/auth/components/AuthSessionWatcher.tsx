"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { getHttpStatus } from "@/shared/api/getHttpStatus";
import { ROUTES } from "@/shared/config/routes.config";

import { AUTH_QUERIES } from "../auth.queries";

/**
 * Mount once per protected layout; renders nothing. Sends the user to login
 * when the session is gone: no session on load (/auth/me → null) or a 401
 * from ANY query or mutation later.
 */
export function AuthSessionWatcher() {
  const queryClient = useQueryClient();
  const { data: user } = useQuery(AUTH_QUERIES.me());

  useEffect(() => {
    const markSignedOut = (error: unknown) => {
      if (getHttpStatus(error) === 401) {
        queryClient.setQueryData(AUTH_QUERIES.me().queryKey, null);
      }
    };

    const unsubscribeQueries = queryClient
      .getQueryCache()
      .subscribe((event) => {
        if (event.type === "updated" && event.action.type === "error") {
          markSignedOut(event.action.error);
        }
      });

    const unsubscribeMutations = queryClient
      .getMutationCache()
      .subscribe((event) => {
        if (event.type === "updated" && event.action.type === "error") {
          markSignedOut(event.action.error);
        }
      });

    return () => {
      unsubscribeQueries();
      unsubscribeMutations();
    };
  }, [queryClient]);

  useEffect(() => {
    if (user === null) {
      window.location.replace(ROUTES.login);
    }
  }, [user]);

  return null;
}
