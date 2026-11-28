"use client";

import { useState } from "react";

import { useRedirectToLogin } from "@/features/auth";

import { useCart } from "./useCart";

export function useCartButton() {
  const { cart, state } = useCart();
  const redirectToLogin = useRedirectToLogin();
  const [open, setOpen] = useState(false);

  // A guest gets the same button as a user (no hydration mismatch) and is
  // sent to login on click instead of opening the drawer.
  const onOpenChange = (nextOpen: boolean) => {
    if (nextOpen && state.isGuest) {
      redirectToLogin();
      return;
    }

    setOpen(nextOpen);
  };

  return {
    state: {
      cart,
      open,
      /** In grosze; 0 until the cart is loaded. */
      totalPrice: cart?.totalPrice ?? 0,
    },
    functions: {
      onOpenChange,
      // Next keeps the left page in <Activity>: an open drawer would still
      // be open after coming back.
      onCheckout: () => setOpen(false),
    },
  };
}
