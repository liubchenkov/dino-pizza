"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ComponentProps, Suspense } from "react";

import { cn } from "@/shared/lib/cn";

const navItemClassName =
  "group/nav-item relative inline-flex items-center gap-1 py-1 text-sm font-medium text-foreground transition-colors duration-150 outline-none hover:text-primary focus-visible:text-primary aria-[current=page]:text-primary [&_svg:not([data-slot=nav-underline])]:size-4 [&_svg:not([data-slot=nav-underline])]:shrink-0";

function NavUnderline() {
  return (
    <svg
      data-slot="nav-underline"
      aria-hidden
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-1 left-0 h-2 w-full overflow-visible text-primary transition-[clip-path] duration-200 ease-out [clip-path:inset(-4px_calc(100%+4px)_-4px_-4px)] group-hover/nav-item:[clip-path:inset(-4px_-4px_-4px_-4px)] group-focus-visible/nav-item:[clip-path:inset(-4px_-4px_-4px_-4px)] group-aria-[current=page]/nav-item:[clip-path:inset(-4px_-4px_-4px_-4px)] motion-reduce:transition-none"
    >
      <path
        d="M2 5.2C14 3.4 27 2.6 41 3.6S67 6.4 80 4.4C87 3.4 93 3 98 3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function isCurrentPath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

type NavLinkProps = ComponentProps<typeof Link>;

function NavLinkBase({ className, children, ...props }: NavLinkProps) {
  return (
    <Link
      data-slot="nav-link"
      className={cn(navItemClassName, className)}
      {...props}
    >
      {children}
      <NavUnderline />
    </Link>
  );
}

function CurrentNavLink({ href, ...props }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = typeof href === "string" && isCurrentPath(pathname, href);

  return (
    <NavLinkBase
      href={href}
      aria-current={isActive ? "page" : undefined}
      {...props}
    />
  );
}

function NavLink(props: NavLinkProps) {
  return (
    <Suspense fallback={<NavLinkBase {...props} />}>
      <CurrentNavLink {...props} />
    </Suspense>
  );
}

type NavButtonProps = ComponentProps<"button">;

function NavButton({
  className,
  children,
  type = "button",
  ...props
}: NavButtonProps) {
  return (
    <button
      data-slot="nav-button"
      type={type}
      className={cn(navItemClassName, "cursor-pointer", className)}
      {...props}
    >
      {children}
      <NavUnderline />
    </button>
  );
}

export { NavButton, NavLink };
