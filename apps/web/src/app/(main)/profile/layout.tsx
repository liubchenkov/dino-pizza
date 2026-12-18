import { AuthLogoutButton, AuthSessionWatcher } from "@/features/auth";
import { UserProfileCard } from "@/features/users";
import { ProfileNav } from "@/layout/ProfileNav";
import { Container } from "@/shared/ui/container";
import { Heading } from "@/shared/ui/heading";

export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  return (
    <>
      <AuthSessionWatcher />
      <Container className="flex flex-col gap-6 pt-10 pb-[102px]">
        <Heading
          as="h1"
          size={2}
          weight="bold"
          className="text-[32px] leading-10 tracking-normal"
        >
          Профиль
        </Heading>

        <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-4 rounded-3xl bg-secondary p-4 lg:sticky lg:top-6 lg:p-6">
            <UserProfileCard />
            <ProfileNav />
            <AuthLogoutButton />
          </aside>

          {children}
        </div>
      </Container>
    </>
  );
}
