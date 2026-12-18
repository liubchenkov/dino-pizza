import "server-only";
import { redirect } from "next/navigation";

import { ROUTES } from "@/shared/config/routes.config";

import type { User } from "../auth.types";
import { getCurrentUser } from "./getCurrentUser";

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    redirect(ROUTES.login);
  }

  return user;
}
