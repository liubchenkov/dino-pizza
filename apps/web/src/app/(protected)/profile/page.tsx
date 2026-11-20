import { Suspense } from "react";

import { requireUser } from "@/features/auth/server";
import { Container } from "@/shared/ui/container";
import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

// Test page for auth: shows the current user from /auth/me.
export default function ProfilePage() {
  return (
    <Container className="flex flex-col gap-6 py-10">
      <Heading size={2}>Профиль</Heading>

      {/* requireUser() reads cookies(), so with cacheComponents it must run
          inside Suspense. */}
      <Suspense fallback={<Text>Загрузка…</Text>}>
        <ProfileDetails />
      </Suspense>
    </Container>
  );
}

async function ProfileDetails() {
  // The page checks the user itself: the layout check alone is not enough,
  // layouts do not re-render on client navigation.
  const user = await requireUser();

  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2">
      <dt className="text-muted-foreground">ID</dt>
      <dd>{user.id}</dd>
      <dt className="text-muted-foreground">Email</dt>
      <dd>{user.email}</dd>
      <dt className="text-muted-foreground">Имя</dt>
      <dd>{user.firstname}</dd>
    </dl>
  );
}
