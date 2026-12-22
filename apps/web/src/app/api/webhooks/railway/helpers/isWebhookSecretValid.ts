import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

function hashSecret(secret: string) {
  return createHash("sha256").update(secret).digest();
}

export function isWebhookSecretValid(
  receivedSecret: string | null,
  expectedSecret: string,
): boolean {
  if (receivedSecret === null) {
    return false;
  }

  return timingSafeEqual(
    hashSecret(receivedSecret),
    hashSecret(expectedSecret),
  );
}
