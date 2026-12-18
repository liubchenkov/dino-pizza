"use client";

import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { useProfileNavLink } from "./hooks/useProfileNavLink";

type ProfileNavLinkProps = {
  href: Route;
  label: string;
  icon: ReactNode;
};

export function ProfileNavLink({ href, label, icon }: ProfileNavLinkProps) {
  const { state } = useProfileNavLink({ href });

  return (
    <Link
      href={href}
      aria-current={state.isActive ? "page" : undefined}
      className="flex h-12 shrink-0 items-center gap-3 rounded-2xl px-4 text-base font-medium text-muted-foreground transition-colors outline-none hover:bg-background hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]"
    >
      {icon}
      {label}
    </Link>
  );
}
