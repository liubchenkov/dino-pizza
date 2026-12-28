import { useEffect, useRef, useState } from "react";

import { getVisibleCategoryId } from "../helpers/getVisibleCategoryId";
import { productCategories } from "../helpers/productCategories";

const ACTIVATION_LINE = 160;

export function useProductCategoryFilters() {
  const listRef = useRef<HTMLUListElement>(null);
  const isCategoryClickedRef = useRef(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | undefined>(
    productCategories[0]?.id,
  );

  useEffect(() => {
    const onScroll = () => {
      if (isCategoryClickedRef.current) {
        return;
      }

      const positions = productCategories.flatMap((category) => {
        const section = document.getElementById(category.id);

        return section
          ? [{ id: category.id, top: section.getBoundingClientRect().top }]
          : [];
      });

      if (positions.length === 0) {
        return;
      }

      const page = document.documentElement;

      setActiveCategoryId(
        getVisibleCategoryId({
          positions,
          activationLine: ACTIVATION_LINE,
          isPageEnd:
            window.scrollY > 0 &&
            window.scrollY + window.innerHeight >= page.scrollHeight - 1,
        }),
      );
    };

    const onCategoryScrollEnd = () => {
      isCategoryClickedRef.current = false;
    };

    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };

    window.addEventListener("scroll", onScroll, options);
    document.addEventListener("scrollend", onCategoryScrollEnd, options);
    window.addEventListener("wheel", onCategoryScrollEnd, options);
    window.addEventListener("touchmove", onCategoryScrollEnd, options);

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const list = listRef.current;
    const activeLink = list?.querySelector<HTMLElement>("[aria-current]");

    if (!list || !activeLink) {
      return;
    }

    const listRect = list.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();

    list.scrollBy({
      left:
        linkRect.left +
        linkRect.width / 2 -
        (listRect.left + listRect.width / 2),
    });
  }, [activeCategoryId]);

  const onCategoryClick = (categoryId: string) => {
    isCategoryClickedRef.current = true;
    setActiveCategoryId(categoryId);
  };

  return {
    state: { activeCategoryId },
    functions: { onCategoryClick },
    listRef,
  };
}
