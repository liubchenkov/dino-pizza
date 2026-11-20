import { isHTTPError } from "ky";

export function getHttpStatus(error: unknown) {
  return isHTTPError(error) ? error.response.status : undefined;
}
