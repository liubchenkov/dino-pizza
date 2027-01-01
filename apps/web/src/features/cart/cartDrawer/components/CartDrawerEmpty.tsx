import { Text } from "@/shared/ui/text";

import { CartDrawerHeader } from "./CartDrawerHeader";

export function CartDrawerEmpty() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <CartDrawerHeader />
      <div className="flex flex-1 items-center justify-center">
        <Text className="text-muted-foreground">Корзина пуста</Text>
      </div>
    </div>
  );
}
