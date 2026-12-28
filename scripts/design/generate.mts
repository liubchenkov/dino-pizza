import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Browser, Page } from "playwright-core";

import type { CartResponse } from "../../packages/types/src/index.d.ts";
import {
  type FontFace,
  ImageStore,
  readFontFaces,
  saveFonts,
} from "./assets.mts";
import {
  createContext,
  launchBrowser,
  mockNetwork,
  settle,
} from "./browser.mts";
import { captureDocument } from "./capture.mts";
import { DocumentBuilder } from "./document.mts";
import { loadCart } from "./fixtures.mts";
import {
  CACHE_DIRECTORY,
  DESIGN_DIRECTORY,
  FONTS_DIRECTORY,
  type Manifest,
  MANIFEST_FILE,
  ORIGINALS_DIRECTORY,
  WEB_ROOT,
} from "./paths.mts";
import { type Screen, SCREENS } from "./screens.mts";
import type { CaptureResult, Viewport } from "./types.mts";
import { VariableStore } from "./variables.mts";

const BASE_URL = process.env.DESIGN_BASE_URL ?? "http://localhost:5173";
const FONT_FAMILY = "SN Pro";
const FILE_NAME = "Dino Pizza";
const VIEWPORTS: Viewport[] = ["Desktop", "Mobile"];

interface ThemedCapture {
  light: CaptureResult;
  dark: CaptureResult;
}

interface CapturedScreen extends ThemedCapture {
  screen: Screen;
  viewport: Viewport;
  fontFaces: FontFace[];
}

async function readSources(): Promise<string[]> {
  const directory = path.join(WEB_ROOT, "src");
  const files = (await readdir(directory, { recursive: true })).filter(
    (file) => /\.tsx?$/.test(file) && !file.includes(".spec."),
  );
  return Promise.all(
    files.map((file) => readFile(path.join(directory, file), "utf8")),
  );
}

function findComponentNames(sources: string[]): string[] {
  return [
    ...new Set(
      sources.flatMap((source) => [
        ...[...source.matchAll(/function ([A-Z]\w+)/g)].map(
          (match) => match[1] ?? "",
        ),
        ...(source.match(/\b[A-Z]\w+Icon\b/g) ?? []),
      ]),
    ),
  ];
}

function readRadii(css: string): Record<string, number> {
  const base = Number(css.match(/--radius:\s*([\d.]+)rem/)?.[1] ?? 0) * 16;
  return Object.fromEntries(
    [
      ...css.matchAll(
        /--radius-(\w+):\s*(?:calc\(var\(--radius\)\s*\*\s*([\d.]+)\)|var\(--radius\))/g,
      ),
    ].map((match) => [
      match[1],
      Number((base * Number(match[2] ?? 1)).toFixed(2)),
    ]),
  );
}

async function captureThemes(
  page: Page,
  images: ImageStore,
  componentNames: string[],
): Promise<ThemedCapture> {
  const options = { componentNames };
  const light = await page.evaluate(captureDocument, options);
  await page.evaluate(() =>
    document.documentElement.classList.replace("light", "dark"),
  );
  const dark = await page.evaluate(captureDocument, options);
  await images.collect(light.root);
  return { light, dark };
}

function getFrameName(screen: Screen, viewport: Viewport, width: number) {
  return `${screen.name} — ${viewport} ${width}`;
}

function getFileName(frame: string): string {
  return `${frame.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
}

async function captureScreen(
  browser: Browser,
  screen: Screen,
  viewport: Viewport,
  cart: CartResponse,
  images: ImageStore,
  componentNames: string[],
): Promise<CapturedScreen> {
  const context = await createContext(browser, viewport);
  await context.addCookies([{ name: "sid", value: "design", url: BASE_URL }]);
  const page = await context.newPage();
  try {
    await mockNetwork(page, BASE_URL, cart);
    await page.goto(`${BASE_URL}${screen.path}`);
    await page.locator(screen.ready).first().waitFor({ timeout: 20_000 });
    await settle(page);
    await screen.prepare?.(page);
    await settle(page);
    await page.screenshot({
      path: path.join(
        ORIGINALS_DIRECTORY,
        getFileName(
          getFrameName(screen, viewport, page.viewportSize()?.width ?? 0),
        ),
      ),
      fullPage: true,
    });
    const themes = await captureThemes(page, images, componentNames);
    const fontFaces = await readFontFaces(page, FONT_FAMILY);
    return { screen, viewport, fontFaces, ...themes };
  } catch (error) {
    throw new Error(`${screen.name} (${viewport}) failed`, { cause: error });
  } finally {
    await context.close();
  }
}

async function generate(): Promise<void> {
  const cart = await loadCart(BASE_URL).catch((error: unknown) => {
    throw new Error(
      `The app must run at ${BASE_URL} with a seeded API (pnpm dev)`,
      { cause: error },
    );
  });
  const [sources, css] = await Promise.all([
    readSources(),
    readFile(path.join(WEB_ROOT, "src/app/globals.css"), "utf8"),
  ]);
  const componentNames = findComponentNames(sources);
  const radii = readRadii(css);
  const images = new ImageStore(BASE_URL);
  await rm(CACHE_DIRECTORY, { recursive: true, force: true });
  await mkdir(ORIGINALS_DIRECTORY, { recursive: true });

  const browser = await launchBrowser();
  try {
    const screens = await Promise.all(
      SCREENS.flatMap((screen) =>
        VIEWPORTS.map((viewport) =>
          captureScreen(
            browser,
            screen,
            viewport,
            cart,
            images,
            componentNames,
          ),
        ),
      ),
    );
    const [first] = screens;
    if (!first) {
      throw new Error("No screens were captured");
    }
    const fonts = await saveFonts(
      first.fontFaces,
      FONT_FAMILY,
      FONTS_DIRECTORY,
    );
    const variables = new VariableStore(
      first.light.tokens,
      first.dark.tokens,
      radii,
    );
    const builder = new DocumentBuilder(variables, images.refs);
    const manifest: Manifest = {
      fonts,
      fontFamily: FONT_FAMILY,
      screens: [],
    };
    for (const { screen, viewport, light, dark } of screens) {
      const input = { viewport, light: light.root, dark: dark.root };
      if (screen.isStateOnly) {
        builder.addStates(input);
        continue;
      }
      builder.addScreen({ ...input, page: screen.page, name: screen.name });
      const frame = getFrameName(screen, viewport, light.root.box.width);
      manifest.screens.push({ frame, file: getFileName(frame) });
    }
    builder.finishInstances();
    const document = builder.build(FILE_NAME, ["Home", "Components"]);
    const save = (file: string, value: object) =>
      writeFile(path.join(DESIGN_DIRECTORY, file), JSON.stringify(value));
    await Promise.all([
      save("document.json", document),
      save("variables.json", variables.toJson()),
      save("images.json", images.toJson()),
      writeFile(MANIFEST_FILE, JSON.stringify(manifest, null, 2)),
    ]);
  } finally {
    await browser.close();
  }
}

await generate();
