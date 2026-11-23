import type { Route } from "next";

import { ROUTES } from "@/shared/config/routes.config";

// Условный origin: путь разбирается относительно него, и если после разбора
// origin другой — путь ведёт на чужой сайт.
const PLACEHOLDER_ORIGIN = "http://placeholder.local";

// Пропускает только пути внутри нашего сайта (защита от open redirect
// через ?next=). Проверяем результат разбора URL, а не исходную строку:
// браузер при разборе вырезает табы и переводы строк, поэтому
// "/\t/evil.com" превращается в "//evil.com" — чужой домен.
export function getSafeRedirect(path: string | null): Route {
  if (!path?.startsWith("/")) {
    return ROUTES.home;
  }

  const url = new URL(path, PLACEHOLDER_ORIGIN);

  if (url.origin !== PLACEHOLDER_ORIGIN) {
    return ROUTES.home;
  }

  // Отдаём нормализованный путь, а не исходную строку.
  // Cast: the path is internal but only known at runtime (an unknown one 404s).
  return (url.pathname + url.search + url.hash) as Route;
}
