import { createHash } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import type { Page } from "playwright-core";

import { shortenFontFamily } from "./fontFamily.mts";
import type { CapturedNode } from "./types.mts";

const THUMBNAIL_WIDTH = 384;
const PHOTO_WIDTH = 640;
const MAX_ATTEMPTS = 3;
const RETRY_DELAY = 500;

function normalizeSource(source: string, baseUrl: string): string {
  const url = new URL(source, baseUrl);
  if (url.pathname === "/_next/image") {
    const width = Number(url.searchParams.get("w"));
    url.searchParams.set(
      "w",
      String(width <= THUMBNAIL_WIDTH ? THUMBNAIL_WIDTH : PHOTO_WIDTH),
    );
  }
  return url.href;
}

async function fetchImage(url: string): Promise<Buffer> {
  const response = await fetch(url, {
    headers: { accept: "image/png,image/jpeg" },
  });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !/png|jpeg/.test(type)) {
    throw new Error(`${url} answered ${response.status} ${type}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

export class ImageStore {
  readonly refs = new Map<string, string>();
  private readonly baseUrl: string;
  private readonly dataUrls = new Map<string, string>();
  private readonly downloads = new Map<string, Promise<string>>();

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  add(bytes: Buffer): string {
    const ref = createHash("sha1").update(bytes).digest("hex");
    const type = bytes[0] === 0x89 ? "png" : "jpeg";
    this.dataUrls.set(
      ref,
      `data:image/${type};base64,${bytes.toString("base64")}`,
    );
    return ref;
  }

  async collect(node: CapturedNode): Promise<void> {
    if (node.kind === "element") {
      await Promise.all(node.children.map((child) => this.collect(child)));
    }
    if (node.kind !== "image" || this.refs.has(node.source)) {
      return;
    }
    const url = normalizeSource(node.source, this.baseUrl);
    const download = this.downloads.get(url) ?? this.download(url);
    this.downloads.set(url, download);
    this.refs.set(node.source, await download);
  }

  toJson(): object {
    return {
      error: false,
      status: 200,
      meta: { images: Object.fromEntries(this.dataUrls) },
    };
  }

  private async download(url: string, attempt = 1): Promise<string> {
    try {
      return this.add(await fetchImage(url));
    } catch (error) {
      if (attempt === MAX_ATTEMPTS) {
        throw new Error(`Could not download ${url}`, { cause: error });
      }
      await setTimeout(RETRY_DELAY * attempt);
      return this.download(url, attempt + 1);
    }
  }
}

export interface FontFace {
  url: string;
  unicodeRange: string;
}

export function readFontFaces(page: Page, family: string): Promise<FontFace[]> {
  return page.evaluate(
    (name) =>
      [...document.styleSheets].flatMap((sheet) =>
        [...sheet.cssRules].flatMap((rule) => {
          if (!(rule instanceof CSSFontFaceRule)) {
            return [];
          }
          const isFamily =
            rule.style.getPropertyValue("font-family").replace(/["']/g, "") ===
            name;
          const source = rule.style
            .getPropertyValue("src")
            .match(/url\("([^"]+)"\)/)?.[1];
          return isFamily && source
            ? [
                {
                  url: new URL(source, sheet.href ?? location.href).href,
                  unicodeRange: rule.style.getPropertyValue("unicode-range"),
                },
              ]
            : [];
        }),
      ),
    family,
  );
}

export async function saveFonts(
  faces: FontFace[],
  family: string,
  directory: string,
): Promise<{ file: string; unicodeRange: string }[]> {
  const prefix = family.replace(/\W/g, "");
  await mkdir(directory, { recursive: true });
  for (const file of await readdir(directory)) {
    if (file.startsWith(`${prefix}-`)) {
      await rm(path.join(directory, file));
    }
  }
  return Promise.all(
    faces.map(async ({ url, unicodeRange }, index) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`${url} answered ${response.status}`);
      }
      const file = `${prefix}-${index + 1}.woff2`;
      await writeFile(
        path.join(directory, file),
        shortenFontFamily(Buffer.from(await response.arrayBuffer()), family),
      );
      return { file, unicodeRange };
    }),
  );
}
