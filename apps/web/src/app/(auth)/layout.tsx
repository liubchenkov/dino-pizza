import { QueryProvider } from "@/app/providers/QueryProvider";
import { GuestGuard } from "@/features/auth/server";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <GuestGuard>{children}</GuestGuard>
      </main>
    </QueryProvider>
  );
}
