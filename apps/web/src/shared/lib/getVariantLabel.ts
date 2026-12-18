import { getCrustLabel } from "./getCrustLabel";
import { getSizeLabel } from "./getSizeLabel";

export function getVariantLabel(size: string, crust: string | null): string {
  if (crust === null) {
    return getSizeLabel(size);
  }

  return `${getSizeLabel(size)}, ${getCrustLabel(crust).toLowerCase()} тесто`;
}
