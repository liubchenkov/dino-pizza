import { XIcon } from "@phosphor-icons/react/ssr";

import { DrawerClose, DrawerTitle } from "@/shared/ui/drawer";

export function CartDrawerHeader() {
  return (
    <div className="flex items-center gap-2 pb-3">
      <DrawerTitle className="flex-1 text-2xl leading-8 font-bold">
        Корзина
      </DrawerTitle>
      <DrawerClose
        aria-label="Закрыть корзину"
        className="flex size-6 shrink-0 items-center justify-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <XIcon weight="bold" className="size-6" />
      </DrawerClose>
    </div>
  );
}
