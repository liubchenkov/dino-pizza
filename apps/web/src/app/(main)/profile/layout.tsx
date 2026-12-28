import { AuthSessionWatcher } from "@/features/auth";
import { Container } from "@/shared/ui/container";

export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  return (
    <>
      <AuthSessionWatcher />
      <Container className="flex flex-col gap-6 pt-10 pb-[102px]">
        {children}
      </Container>
    </>
  );
}
