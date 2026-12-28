import {
  type Browser,
  type BrowserContext,
  chromium,
  type Page,
} from "playwright-core";

import type { CartResponse } from "../../packages/types/src/index.d.ts";
import { USER } from "./fixtures.mts";
import type { Viewport } from "./types.mts";

const VIEWPORTS = {
  Desktop: { width: 1440, height: 900 },
  Mobile: { width: 390, height: 844 },
} satisfies Record<Viewport, { width: number; height: number }>;

const FREEZE_STYLE = `
*, *::before, *::after {
  transition: none !important;
  animation: none !important;
  scrollbar-gutter: auto !important;
  caret-color: transparent !important;
}
nextjs-portal, .tsqd-parent-container { display: none !important; }
`;

export function launchBrowser(): Promise<Browser> {
  return chromium.launch({
    channel: process.env.DESIGN_BROWSER_CHANNEL ?? "chrome",
  });
}

export async function createContext(
  browser: Browser,
  viewport: Viewport,
): Promise<BrowserContext> {
  const isMobile = viewport === "Mobile";
  const context = await browser.newContext({
    viewport: VIEWPORTS[viewport],
    isMobile,
    hasTouch: isMobile,
    reducedMotion: "reduce",
    colorScheme: "light",
    locale: "ru-RU",
    timezoneId: "Europe/Warsaw",
  });
  await context.addInitScript((css) => {
    const addStyle = () => {
      const style = document.createElement("style");
      style.textContent = css;
      document.head.append(style);
    };
    if (document.head) {
      addStyle();
    } else {
      document.addEventListener("DOMContentLoaded", addStyle);
    }
  }, FREEZE_STYLE);
  return context;
}

export async function mockNetwork(
  page: Page,
  baseUrl: string,
  cart: CartResponse,
): Promise<void> {
  const answers: Record<string, unknown> = {
    "/api/auth/me": USER,
    "/api/cart": cart,
  };
  await page.route(`${new URL(baseUrl).origin}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    if (route.request().method() !== "GET") {
      return route.abort();
    }
    if (pathname.startsWith("/api/products")) {
      return route.continue();
    }
    return pathname in answers
      ? route.fulfill({ json: answers[pathname] })
      : route.abort();
  });
}

export async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const images = [...document.images].filter(
      (image) => image.getClientRects().length > 0,
    );
    for (const image of images) {
      image.loading = "eager";
    }
    await Promise.all(images.map((image) => image.decode().catch(() => null)));
    await document.fonts.ready;
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  });
}
