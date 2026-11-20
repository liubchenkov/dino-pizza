import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

/** Centers content and limits its width; the same column for every section. */
function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="container"
      className={cn("mx-auto w-full max-w-312 px-6", className)}
      {...props}
    />
  );
}

export { Container };
