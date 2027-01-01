import { Suspense } from "react";

import { QueryProvider } from "@/app/providers/QueryProvider";
import { AuthCardSkeleton } from "@/features/auth";
import { GuestGate } from "@/features/auth/server";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<AuthCardSkeleton />}>
          <GuestGate>{children}</GuestGate>
        </Suspense>
      </main>
    </QueryProvider>
  );
}
