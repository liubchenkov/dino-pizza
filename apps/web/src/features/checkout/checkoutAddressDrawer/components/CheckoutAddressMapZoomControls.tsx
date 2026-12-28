"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react/ssr";
import { useMap } from "react-map-gl/maplibre";

import { Button } from "@/shared/ui/button";

export function CheckoutAddressMapZoomControls() {
  const { current: map } = useMap();

  return (
    <div className="absolute right-3 bottom-3 flex flex-col gap-4">
      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label="Приблизить"
        onClick={() => map?.zoomIn()}
      >
        <PlusIcon weight="bold" className="size-5" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label="Отдалить"
        onClick={() => map?.zoomOut()}
      >
        <MinusIcon weight="bold" className="size-5" />
      </Button>
    </div>
  );
}
