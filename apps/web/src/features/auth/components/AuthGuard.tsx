import "server-only";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { type ReactNode, Suspense } from "react";

import { getQueryClient } from "@/shared/api/queryClient.api";

import { AUTH_QUERIES } from "../auth.queries";
import { requireUser } from "../lib/requireUser";
import { AuthSessionWatcher } from "./AuthSessionWatcher";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  return (
    <Suspense>
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}

async function AuthGate({ children }: Pick<AuthGuardProps, "children">) {
  const user = await requireUser();

  const queryClient = getQueryClient();
  queryClient.setQueryData(AUTH_QUERIES.me().queryKey, user);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AuthSessionWatcher>{children}</AuthSessionWatcher>
    </HydrationBoundary>
  );
}
