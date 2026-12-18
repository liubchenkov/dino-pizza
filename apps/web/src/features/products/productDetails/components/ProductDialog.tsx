"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Dialog, DialogContent } from "@/shared/ui/dialog";

import { PRODUCT_DETAILS_TITLE_ID } from "../productDetails.constants";

type ProductDialogProps = {
  children: ReactNode;
};

export function ProductDialog({ children }: ProductDialogProps) {
  const router = useRouter();

  const onOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      router.back();
    }
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent
        aria-labelledby={PRODUCT_DETAILS_TITLE_ID}
        className="block max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[1.5rem] bg-background p-0 sm:max-w-231"
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}
