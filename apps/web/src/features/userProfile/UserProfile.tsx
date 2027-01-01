"use client";

import { CheckoutAddressDialog } from "@/features/checkout";
import { Heading } from "@/shared/ui/heading";
import { LoaderGate } from "@/shared/ui/loader-gate";

import { UserProfileAddressTile } from "./components/UserProfileAddressTile";
import { UserProfileCardsTile } from "./components/UserProfileCardsTile";
import { UserProfileDevicesTile } from "./components/UserProfileDevicesTile";
import { UserProfileEditDrawer } from "./components/UserProfileEditDrawer";
import { UserProfileFirstOrderTile } from "./components/UserProfileFirstOrderTile";
import { UserProfileInfoTile } from "./components/UserProfileInfoTile";
import { UserProfileOrdersTile } from "./components/UserProfileOrdersTile";
import { UserProfileTileSkeleton } from "./components/UserProfileTileSkeleton";
import { useUserProfile } from "./useUserProfile";

export function UserProfile() {
  const { state } = useUserProfile();

  return (
    <>
      <Heading
        as="h1"
        size={2}
        weight="bold"
        className="text-[32px] leading-10 tracking-normal"
      >
        Профиль
      </Heading>

      <div className="grid grid-cols-2 gap-2 max-sm:-mx-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <div className="col-span-2 xl:col-span-1">
          <LoaderGate
            isLoading={state.isUserLoading}
            loader={<UserProfileTileSkeleton />}
          >
            {state.user && (
              <UserProfileEditDrawer user={state.user}>
                <UserProfileInfoTile user={state.user} />
              </UserProfileEditDrawer>
            )}
          </LoaderGate>
        </div>

        <LoaderGate
          isLoading={state.orders.isLoading}
          loader={<UserProfileTileSkeleton />}
        >
          {state.orders.hasNoOrders ? (
            <UserProfileFirstOrderTile />
          ) : (
            <UserProfileOrdersTile orders={state.orders} />
          )}
        </LoaderGate>

        <LoaderGate
          isLoading={state.isUserLoading}
          loader={<UserProfileTileSkeleton />}
        >
          <CheckoutAddressDialog>
            <UserProfileAddressTile user={state.user} />
          </CheckoutAddressDialog>
        </LoaderGate>

        <LoaderGate
          isLoading={state.savedCards.isLoading}
          loader={<UserProfileTileSkeleton />}
        >
          <UserProfileCardsTile savedCards={state.savedCards} />
        </LoaderGate>
        <UserProfileDevicesTile />
      </div>
    </>
  );
}
