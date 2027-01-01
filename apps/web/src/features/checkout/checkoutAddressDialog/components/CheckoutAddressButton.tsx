"use client";

import { CaretDownIcon } from "@phosphor-icons/react/ssr";

import { useCurrentUser } from "@/features/auth";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { LoaderGate } from "@/shared/ui/loader-gate";

import { CheckoutAddressDialog, formatAddressLine } from "..";
import { formatShortAddress } from "../helpers/formatShortAddress";
import { CheckoutAddressButtonSkeleton } from "./CheckoutAddressButtonSkeleton";

interface Props {
  className?: string;
  compact?: boolean;
}

export function CheckoutAddressButton({ className, compact = false }: Props) {
  const user = useCurrentUser();
  const savedAddress = user?.address;
  const formatAddress = compact ? formatShortAddress : formatAddressLine;

  return (
    <LoaderGate
      isLoading={user === undefined}
      loader={<CheckoutAddressButtonSkeleton />}
    >
      <CheckoutAddressDialog>
        <Button
          variant="plain"
          className={cn(
            "max-w-full min-w-0 shrink px-0 text-base transition-none sm:max-w-80",
            className,
          )}
        >
          <span className="truncate">
            {savedAddress ? formatAddress(savedAddress) : "Укажите адрес"}
          </span>
          <CaretDownIcon
            weight="bold"
            className="transition-transform duration-200 group-aria-expanded/button:rotate-180 motion-reduce:transition-none"
          />
        </Button>
      </CheckoutAddressDialog>
    </LoaderGate>
  );
}
