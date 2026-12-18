import "server-only";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { ROUTES } from "@/shared/config/routes.config";

import { getCurrentUser } from "../helpers/getCurrentUser";

interface GuestGateProps {
  children: ReactNode;
}

export async function GuestGate({ children }: GuestGateProps) {
  const user = await getCurrentUser();

  if (user) {
    redirect(ROUTES.home);
  }

  return children;
}
