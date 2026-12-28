import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  createDesignProject,
  generateSource,
  readDocument,
  type SceneNode,
  type Variables,
} from "@siberiacancode/design";
import type { Browser } from "playwright-core";

import { launchBrowser } from "./browser.mts";
import {
  CACHE_DIRECTORY,
  DESIGN_DIRECTORY,
  FONTS_DIRECTORY,
  type Manifest,
  MANIFEST_FILE,
  ORIGINALS_DIRECTORY,
} from "./paths.mts";

const WORKER_COUNT = 4;
const COLOR_THRESHOLD = 32;
const MAX_MISMATCH_PERCENT = 2;
const COMPARISON_DIRECTORY = path.join(CACHE_DIRECTORY, "comparison");

interface Comparison {
  frame: string;
  mismatch: number;
  sizes: string;
}

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, "utf8")) as unknown;
}

function toDataUrl(bytes: Buffer, type: string): string {
  return `data:${type};base64,${bytes.toString("base64")}`;
}

async function readFontCss(manifest: Manifest): Promise<string> {
  const faces = await Promise.all(
    manifest.fonts.map(async ({ file, unicodeRange }) => {
      const bytes = await readFile(path.join(FONTS_DIRECTORY, file));
      return `@font-face{font-family:"${manifest.fontFamily}";font-weight:200 900;src:url(${toDataUrl(bytes, "font/woff2")});unicode-range:${unicodeRange}}`;
    }),
  );
  return faces.join("");
}

async function compareFrame(
  browser: Browser,
  node: SceneNode,
  file: string,
  fontCss: string,
): Promise<Comparison> {
  const { markup, css } = generateSource(
    node,
    { framework: "html", styles: "css" },
    true,
  );
  const page = await browser.newPage({
    viewport: {
      width: Math.round(node.box.width),
      height: Math.round(node.box.height),
    },
  });
  try {
    await page.setContent(
      `<!doctype html><meta charset="utf-8"><style>body{margin:0}${fontCss}${css}</style><body>${markup}</body>`,
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((image) => image.decode().catch(() => null)),
      );
    });
    const rendered = await page.screenshot();
    const original = await readFile(path.join(ORIGINALS_DIRECTORY, file));
    await page.setContent("<!doctype html><body style='margin:0'></body>");
    const { mismatch, sizes, image } = await page.evaluate(
      async ({ sources, threshold }) => {
        const [before, after] = await Promise.all(
          sources.map(async (source) => {
            const image = new Image();
            image.src = source;
            await image.decode();
            return image;
          }),
        );
        if (!before || !after) {
          throw new Error("Missing screenshots");
        }
        const width = Math.max(before.width, after.width);
        const height = Math.max(before.height, after.height);
        const canvas = document.createElement("canvas");
        canvas.width = width * 3;
        canvas.height = height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) {
          throw new Error("No canvas context");
        }
        context.drawImage(before, 0, 0);
        context.drawImage(after, width, 0);
        const first = context.getImageData(0, 0, width, height);
        const second = context.getImageData(width, 0, width, height);
        const result = context.createImageData(width, height);
        let count = 0;
        for (let index = 0; index < first.data.length; index += 4) {
          const difference = Math.max(
            ...[0, 1, 2, 3].map((channel) =>
              Math.abs(
                (first.data[index + channel] ?? 0) -
                  (second.data[index + channel] ?? 0),
              ),
            ),
          );
          const isDifferent = difference > threshold;
          count += isDifferent ? 1 : 0;
          result.data.set(
            isDifferent ? [230, 0, 60, 255] : [245, 245, 245, 255],
            index,
          );
        }
        context.putImageData(result, width * 2, 0);
        return {
          mismatch: (count / (width * height)) * 100,
          sizes: `${before.width}×${before.height} / ${after.width}×${after.height}`,
          image: canvas.toDataURL("image/png"),
        };
      },
      {
        sources: [original, rendered].map((bytes) =>
          toDataUrl(bytes, "image/png"),
        ),
        threshold: COLOR_THRESHOLD,
      },
    );
    await writeFile(
      path.join(COMPARISON_DIRECTORY, file),
      Buffer.from(image.split(",")[1] ?? "", "base64"),
    );
    return { frame: node.source.name ?? "", mismatch, sizes };
  } finally {
    await page.close();
  }
}

async function compare(): Promise<void> {
  const [document, variables, images, manifest] = (await Promise.all([
    readJson(path.join(DESIGN_DIRECTORY, "document.json")),
    readJson(path.join(DESIGN_DIRECTORY, "variables.json")),
    readJson(path.join(DESIGN_DIRECTORY, "images.json")),
    readJson(MANIFEST_FILE),
  ])) as [
    object,
    { meta: Variables },
    { meta: { images: Record<string, string> } },
    Manifest,
  ];
  const project = createDesignProject(
    { ...readDocument(document), images: images.meta.images },
    variables.meta,
  );
  const scenes = project.pages.map((page) => project.pageScene(page.id));
  const warnings = scenes.flatMap((scene) => scene.warnings);
  const frames = new Map(
    scenes.flatMap((scene) =>
      scene.roots.map((node) => [node.source.name, node] as const),
    ),
  );
  const fontCss = await readFontCss(manifest);
  await rm(COMPARISON_DIRECTORY, { recursive: true, force: true });
  await mkdir(COMPARISON_DIRECTORY, { recursive: true });

  const results: Comparison[] = [];
  const queue = [...manifest.screens];
  const browser = await launchBrowser();
  const work = async () => {
    for (let screen = queue.shift(); screen; screen = queue.shift()) {
      const node = frames.get(screen.frame);
      if (!node) {
        throw new Error(`Frame ${screen.frame} is missing in document.json`);
      }
      results.push(await compareFrame(browser, node, screen.file, fontCss));
    }
  };
  try {
    await Promise.all(Array.from({ length: WORKER_COUNT }, work));
  } finally {
    await browser.close();
  }

  results.sort((first, second) => second.mismatch - first.mismatch);
  console.table(
    results.map(({ frame, mismatch, sizes }) => ({
      frame,
      "mismatch, %": Number(mismatch.toFixed(2)),
      "original / design": sizes,
    })),
  );
  console.log(`Side-by-side images: ${COMPARISON_DIRECTORY}`);
  for (const warning of new Set(warnings)) {
    console.warn(warning);
  }
  if (results.some(({ mismatch }) => mismatch > MAX_MISMATCH_PERCENT)) {
    process.exitCode = 1;
  }
}

await compare();
