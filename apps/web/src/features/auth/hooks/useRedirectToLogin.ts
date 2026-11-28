"use client";

import { usePathname, useRouter } from "next/navigation";

import { getLoginHref } from "../lib/getLoginHref";

export function useRedirectToLogin() {
  const router = useRouter();
  const pathname = usePathname();

  return () => router.push(getLoginHref(pathname));
}
