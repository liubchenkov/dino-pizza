import { CheckoutAddressButton, CheckoutForm } from "@/features/checkout";
import { Container } from "@/shared/ui/container";

export default function CheckoutPage() {
  return (
    <Container className="pt-10 pb-[102px]">
      <CheckoutForm
        addressButton={<CheckoutAddressButton className="text-base" />}
      />
    </Container>
  );
}
