import type { SavedAddress } from "../address.types";

export function formatShortAddress(
  address: Pick<SavedAddress, "street" | "house">,
) {
  const street = address.street.trim().replace(/^вулиця\s+|\s+вулиця$/i, "");
  return `${street}, ${address.house}`;
}
