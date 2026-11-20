import Image from "next/image";

import bannerBackground from "../assets/banner-background.png";
import mascot from "../assets/mascot.svg";

export function ProductBanner() {
  return (
    <aside className="relative flex h-[365px] flex-col overflow-hidden rounded-[1.5rem] p-4">
      <Image
        src={bannerBackground}
        alt=""
        fill
        sizes="272px"
        unoptimized
        quality={100}
        className="pointer-events-none object-cover"
      />

      <p className="relative text-2xl font-bold tracking-[0.12px] text-neutral-100">
        Кушай нашу пиццу из любой точки мира
      </p>

      <div className="absolute top-[131px] left-1/2 h-[157px] w-[161px] -translate-x-1/2 -rotate-[5.17deg] overflow-hidden rounded-[1.5rem] bg-background shadow-[0_4px_4px_rgba(0,0,0,0.24)]">
        <Image
          src={mascot}
          alt=""
          className="absolute top-[9.19%] left-[14.05%]"
        />
      </div>
    </aside>
  );
}
