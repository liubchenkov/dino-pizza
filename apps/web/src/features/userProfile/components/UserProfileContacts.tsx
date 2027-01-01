import type { User } from "../userProfile.types";

type UserProfileContactsProps = {
  user: User;
};

export function UserProfileContacts({ user }: UserProfileContactsProps) {
  return (
    <span className="flex flex-col gap-1 text-sm">
      <span>{user.phone ?? "Телефон не указан"}</span>
      <span className="wrap-anywhere">{user.email}</span>
    </span>
  );
}
