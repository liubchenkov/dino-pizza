import "server-only";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";

import { ROUTES } from "@/shared/config/routes.config";

import { getCurrentUser } from "../lib/getCurrentUser";

interface GuestGuardProps {
  children: ReactNode;
}

export function GuestGuard({ children }: GuestGuardProps) {
  return (
    <Suspense>
      <GuestGate>{children}</GuestGate>
    </Suspense>
  );
}

async function GuestGate({ children }: GuestGuardProps) {
  const user = await getCurrentUser();

  if (user) {
    redirect(ROUTES.home);
  }

  return children;
}
