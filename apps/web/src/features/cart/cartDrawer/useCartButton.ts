"use client";

import { useState } from "react";

import { useRedirectToLogin } from "@/features/auth";

import { useCart } from "../hooks/useCart";

export function useCartButton() {
  const { cart, state } = useCart();
  const redirectToLogin = useRedirectToLogin();
  const [open, setOpen] = useState(false);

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
      totalPrice: cart?.totalPrice ?? 0,
    },
    functions: {
      onOpenChange,
      onCheckout: () => setOpen(false),
    },
  };
}
