import { MagnifyingGlassIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/shared/ui/button";

export function ProductSearchButton() {
  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label="Поиск по меню"
      className="[&_svg:not([class*='size-'])]:size-5"
    >
      <MagnifyingGlassIcon weight="bold" />
    </Button>
  );
}
