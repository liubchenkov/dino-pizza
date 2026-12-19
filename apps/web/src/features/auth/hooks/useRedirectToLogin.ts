"use client";

import { useRouter } from "next/navigation";

import { getLoginHref } from "../helpers/getLoginHref";

export function useRedirectToLogin() {
  const router = useRouter();

  return () => router.push(getLoginHref(window.location.pathname));
}
