import type { User } from "../../users.types";

type UserProfileContactsProps = {
  user: User;
};

export function UserProfileContacts({ user }: UserProfileContactsProps) {
  return (
    <>
      <span className="block truncate">{user.email}</span>
      <span className="block truncate">
        {user.phone ?? "Телефон не указан"}
      </span>
    </>
  );
}
