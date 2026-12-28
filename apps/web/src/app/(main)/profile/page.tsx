import { AuthDevicesTile, AuthLogoutButton } from "@/features/auth";
import { CheckoutAddressTile } from "@/features/checkout";
import { OrderTile } from "@/features/orders";
import { PaymentCardsTile } from "@/features/payments";
import { UserProfile } from "@/features/users";
import { ThemeTile } from "@/layout/ThemeTile";
import { Heading } from "@/shared/ui/heading";

export default function ProfilePage() {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <Heading
          as="h1"
          size={2}
          weight="bold"
          className="text-[32px] leading-10 tracking-normal"
        >
          Профиль
        </Heading>
        <AuthLogoutButton />
      </div>

      <div className="grid grid-cols-2 gap-2 max-sm:-mx-2 sm:gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="col-span-2">
          <UserProfile />
        </div>
        <OrderTile />
        <CheckoutAddressTile />
        <PaymentCardsTile />
        <AuthDevicesTile />
        <div className="col-span-2">
          <ThemeTile />
        </div>
      </div>
    </>
  );
}
