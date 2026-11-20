import { QueryProvider } from "@/app/providers/QueryProvider";
import { AuthGuard } from "@/features/auth/server";
import { Footer } from "@/layout/Footer";
import { Header } from "@/layout/Header";

// Every page in this group needs a session. Add its path to PROTECTED_PATHS
// in src/proxy.ts too (see docs/architecture.md, "Protected pages").
export default function ProtectedLayout({ children }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      {/* AuthGuard wraps only the user-dependent chrome, never children:
          pages render in parallel and check the user themselves. */}
      <AuthGuard>
        <Header />
      </AuthGuard>
      <main>{children}</main>
      <Footer />
    </QueryProvider>
  );
}
