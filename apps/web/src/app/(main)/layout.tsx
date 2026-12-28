import { QueryProvider } from "@/app/providers/QueryProvider";
import { CheckoutAddressButton } from "@/features/checkout";
import { Footer } from "@/layout/Footer";
import { Header } from "@/layout/Header";

export default function MainLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      <Header addressButton={<CheckoutAddressButton compact />} />
      <main>{children}</main>
      <Footer />
      {modal}
    </QueryProvider>
  );
}
