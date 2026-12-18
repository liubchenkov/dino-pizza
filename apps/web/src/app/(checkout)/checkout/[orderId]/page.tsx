import { Suspense } from "react";

import { Container } from "@/shared/ui/container";

import { CheckoutPayment } from "./_components/CheckoutPayment";

export default function CheckoutPaymentPage({
  params,
}: PageProps<"/checkout/[orderId]">) {
  return (
    <Container className="pt-10 pb-[102px]">
      <Suspense>
        <CheckoutPayment params={params} />
      </Suspense>
    </Container>
  );
}
