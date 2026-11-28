import { Pixelify_Sans } from "next/font/google";

import { cn } from "@/shared/lib/cn";

// The JB brand mark is set in Pixelify Sans; only this logo uses the font.
const pixelifySans = Pixelify_Sans({ subsets: ["latin"], weight: "700" });

export function CheckoutJbLogo() {
  return (
    <span
      aria-hidden
      className={cn(
        pixelifySans.className,
        "flex h-6 w-fit items-center justify-center rounded-full bg-foreground px-3 py-0.5 text-xl leading-7 font-bold tracking-[1px] text-background lowercase",
      )}
    >
      jb
    </span>
  );
}
