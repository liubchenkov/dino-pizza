import { Suspense } from "react";

import { PaymentForm } from "@/features/payments";
import { Container } from "@/shared/ui/container";

export default function CheckoutPaymentPage({
  params,
}: PageProps<"/checkout/[orderId]">) {
  return (
    <Container className="pt-10 pb-[102px]">
      <Suspense>
        <CheckoutPaymentContent params={params} />
      </Suspense>
    </Container>
  );
}

async function CheckoutPaymentContent({
  params,
}: Pick<PageProps<"/checkout/[orderId]">, "params">) {
  const { orderId } = await params;

  return <PaymentForm orderId={orderId} />;
}
