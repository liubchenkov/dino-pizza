import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "../..");
export const WEB_ROOT = path.join(ROOT, "apps/web");
export const DESIGN_DIRECTORY = path.join(ROOT, "design");
export const FONTS_DIRECTORY = path.join(DESIGN_DIRECTORY, "fonts");
export const CACHE_DIRECTORY = path.join(ROOT, "node_modules/.cache/design");
export const ORIGINALS_DIRECTORY = path.join(CACHE_DIRECTORY, "original");
export const MANIFEST_FILE = path.join(CACHE_DIRECTORY, "manifest.json");

export interface Manifest {
  fonts: { file: string; unicodeRange: string }[];
  fontFamily: string;
  screens: { frame: string; file: string }[];
}
