import { QueryProvider } from "@/app/providers/QueryProvider";
import { Footer } from "@/layout/Footer";
import { Header } from "@/layout/Header";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      <Header />
      <main>{children}</main>
      <Footer />
    </QueryProvider>
  );
}
