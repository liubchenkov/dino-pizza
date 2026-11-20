import "server-only";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { type ReactNode, Suspense } from "react";

import { getQueryClient } from "@/shared/api/queryClient.api";

import { AUTH_QUERIES } from "../auth.queries";
import { getCurrentUser } from "../lib/getCurrentUser";

interface AuthUserHydratorProps {
  children: ReactNode;
  /** Shown while the session is checked; keep it the size of the content. */
  fallback?: ReactNode;
}

// The public counterpart of AuthGuard: puts the current user, or null for a
// guest, into the React Query cache, so client useQuery(AUTH_QUERIES.me())
// gets it with no request. It never redirects and mounts no session
// watcher: on public pages a guest and a 401 are normal.
export function AuthUserHydrator({
  children,
  fallback,
}: AuthUserHydratorProps) {
  return (
    <Suspense fallback={fallback}>
      <AuthUserGate>{children}</AuthUserGate>
    </Suspense>
  );
}

async function AuthUserGate({
  children,
}: Pick<AuthUserHydratorProps, "children">) {
  const user = await getCurrentUser();

  const queryClient = getQueryClient();
  queryClient.setQueryData(AUTH_QUERIES.me().queryKey, user);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {children}
    </HydrationBoundary>
  );
}
