import Image from "next/image";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";

import ellipseLarge from "../assets/promo-ellipse-lg.svg";
import ellipseMedium from "../assets/promo-ellipse-md.svg";
import ellipseSmall from "../assets/promo-ellipse-sm.svg";
import sparkleCenter from "../assets/promo-sparkle-center.svg";
import sparkleLeft from "../assets/promo-sparkle-left.svg";
import sparkleRight from "../assets/promo-sparkle-right.svg";
import type { Product } from "../productCatalog.types";

type ProductPromoCardProps = {
  product: Product;
};

export function ProductPromoCard({ product }: ProductPromoCardProps) {
  return (
    <article className="flex h-81.5 flex-col items-center justify-between overflow-hidden rounded-[1.5rem] bg-primary px-6 pb-6">
      {/* -mx-6: the image area bleeds over the card padding. */}
      <div className="relative -mx-6 flex h-47.5 items-center self-stretch">
        <Image src={ellipseLarge} alt="" className="absolute top-40 left-0.5" />
        <Image
          src={sparkleLeft}
          alt=""
          className="absolute top-38 left-5 rotate-[16.67deg]"
        />

        <div className="relative h-44.5 w-full">
          <div className="absolute top-[-0.53%] left-0 h-[102.48%] w-[103.72%]">
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              sizes="191px"
              className="object-cover"
            />
          </div>
        </div>

        <Image
          src={ellipseSmall}
          alt=""
          className="absolute top-44 left-[26px]"
        />
        <Image
          src={sparkleRight}
          alt=""
          className="absolute top-40 left-[171px] rotate-[40.59deg]"
        />
        <Image
          src={sparkleCenter}
          alt=""
          className="absolute top-[158px] left-[142px]"
        />
        <Image
          src={ellipseMedium}
          alt=""
          className="absolute top-[147px] left-[177px]"
        />
      </div>

      <h3 className="h-16 w-full text-center text-xl font-bold tracking-[0.1px] text-primary-foreground">
        {product.title}
      </h3>

      <Button variant="secondary" className="h-10 w-full px-6">
        от {formatPrice(product.priceFrom)}
      </Button>
    </article>
  );
}
