import { useQuery } from "@tanstack/react-query";

import { AUTH_QUERIES } from "../api/auth.queries";
import type { User } from "../auth.types";

export function useCurrentUser(): User | null | undefined {
  const { data } = useQuery(AUTH_QUERIES.me());

  return data;
}
