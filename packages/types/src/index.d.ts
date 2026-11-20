// Contracts shared by apps/api and apps/web. Types only: both apps import
// them with `import type`, so nothing from this package exists at runtime.
//
// A declaration file (.d.ts), not .ts: apps/api compiles with
// `rootDir: "."`, and tsc refuses a .ts source outside rootDir, but reads
// declaration files from anywhere.

/** POST /api/auth/register, POST /api/auth/login, GET /api/auth/me */
export interface UserResponse {
  id: string;
  email: string;
  firstname: string;
  middlename: string | null;
  lastname: string | null;
  phone: string | null;
  city: string | null;
  avatarUrl: string | null;
}

/** POST /api/auth/login */
export interface LoginRequest {
  email: string;
  password: string;
}

/** POST /api/auth/register */
export interface RegisterRequest extends LoginRequest {
  firstname: string;
}

/** GET /api/products: an item of the menu. */
export interface ProductResponse {
  id: string;
  /** e.g. "pizza". */
  category: string;
  name: string;
  description: string;
  /** Absolute image URL. */
  img: string;
  /** The lowest size price, in minor units (grosze): 2999 = 29.99 zł. */
  priceFrom: number;
  isVegetarian: boolean;
  isGlutenFree: boolean;
  isNovelty: boolean;
  isHit: boolean;
}
