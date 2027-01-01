import { bentoTileVariants } from "@/shared/ui/bento-tile";

export function UserProfileTileSkeleton() {
  return (
    <div
      aria-hidden
      className={bentoTileVariants({
        interactive: false,
        className: "min-h-52 animate-pulse sm:min-h-72",
      })}
    />
  );
}
