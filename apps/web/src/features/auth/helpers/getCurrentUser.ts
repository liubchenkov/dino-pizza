import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";

import { getHttpStatus } from "@/shared/api/getHttpStatus";
import { http } from "@/shared/api/http.api";

import { AuthApi } from "../api/auth.api";
import { SESSION_COOKIE_NAME } from "../auth.constants";
import type { User } from "../auth.types";

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies();

  if (!cookieStore.has(SESSION_COOKIE_NAME)) {
    return null;
  }

  const authApi = new AuthApi(
    http.extend({ headers: { cookie: cookieStore.toString() } }),
  );

  try {
    return await authApi.me();
  } catch (error) {
    if (getHttpStatus(error) === 401) {
      return null;
    }

    throw error;
  }
});
