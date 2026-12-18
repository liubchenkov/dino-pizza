import { AuthSessionWatcher } from "@/features/auth";
import { OrderList } from "@/features/orders";
import { Container } from "@/shared/ui/container";

export default function OrdersPage() {
  return (
    <>
      <AuthSessionWatcher />
      <Container className="pt-10 pb-[102px]">
        <OrderList />
      </Container>
    </>
  );
}
