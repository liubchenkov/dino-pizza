import type { User } from "../userProfile.types";

export function getUserFullName(user: User) {
  return [user.firstName, user.lastName].filter(Boolean).join(" ");
}
