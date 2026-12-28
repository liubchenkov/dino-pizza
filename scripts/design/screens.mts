import type { Page } from "playwright-core";

export interface Screen {
  page: string;
  name: string;
  path: string;
  ready: string;
  isStateOnly?: boolean;
  prepare?: (page: Page) => Promise<void>;
}

function createHoveredCard(name: string, selector: string): Screen {
  return {
    page: "Home",
    name,
    path: "/",
    ready: selector,
    isStateOnly: true,
    prepare: async (page) => {
      const link = page.locator(selector).first();
      await link.evaluate((element) =>
        element.parentElement?.setAttribute("data-design-state", "Hover"),
      );
      await link.hover();
    },
  };
}

export const SCREENS: Screen[] = [
  { page: "Home", name: "Home", path: "/", ready: "article" },
  createHoveredCard("Hovered card", "article a:not(:has(h3 svg))"),
  createHoveredCard("Hovered vegetarian card", "article a:has(h3 svg)"),
];
