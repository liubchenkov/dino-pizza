import { QueryProvider } from "@/app/providers/QueryProvider";
import { AuthSessionWatcher } from "@/features/auth";
import { Footer } from "@/layout/Footer";
import { Header } from "@/layout/Header";

export default function ProtectedLayout({ children }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      <AuthSessionWatcher />
      <Header />
      <main>{children}</main>
      <Footer />
    </QueryProvider>
  );
}
