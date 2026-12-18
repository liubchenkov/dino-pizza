import { PROFILE_NAV_ITEMS } from "./constants/profileNavItems";
import { ProfileNavLink } from "./ProfileNavLink";

export function ProfileNav() {
  return (
    <nav
      aria-label="Разделы профиля"
      className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1 lg:flex-col lg:overflow-visible"
    >
      {PROFILE_NAV_ITEMS.map((item) => (
        <ProfileNavLink
          key={item.href}
          href={item.href}
          label={item.label}
          icon={<item.icon aria-hidden className="size-5 shrink-0" />}
        />
      ))}
    </nav>
  );
}
