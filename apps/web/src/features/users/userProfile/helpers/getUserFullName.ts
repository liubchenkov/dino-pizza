import type { User } from "../../users.types";

export function getUserFullName(user: User) {
  return [user.firstName, user.lastName].filter(Boolean).join(" ");
}
