import type { User } from "../../users.types";

export function getUserFullName(user: User) {
  return [user.firstname, user.lastname].filter(Boolean).join(" ");
}
