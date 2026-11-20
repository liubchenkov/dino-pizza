import "server-only";
import { redirect } from "next/navigation";

import { LOGIN_PATH } from "../auth.constants";
import type { User } from "../auth.types";
import { getCurrentUser } from "./getCurrentUser";

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    redirect(LOGIN_PATH);
  }

  return user;
}
