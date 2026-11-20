import { HOME_PATH } from "../auth.constants";

// Условный origin: путь разбирается относительно него, и если после разбора
// origin другой — путь ведёт на чужой сайт.
const PLACEHOLDER_ORIGIN = "http://placeholder.local";

// Пропускает только пути внутри нашего сайта (защита от open redirect
// через ?next=). Проверяем результат разбора URL, а не исходную строку:
// браузер при разборе вырезает табы и переводы строк, поэтому
// "/\t/evil.com" превращается в "//evil.com" — чужой домен.
export function getSafeRedirect(path: string | null) {
  if (!path?.startsWith("/")) {
    return HOME_PATH;
  }

  const url = new URL(path, PLACEHOLDER_ORIGIN);

  if (url.origin !== PLACEHOLDER_ORIGIN) {
    return HOME_PATH;
  }

  // Отдаём нормализованный путь, а не исходную строку.
  return url.pathname + url.search + url.hash;
}
