
import { timingSafeEqual } from "node:crypto";

export function isAuthorized(request: Request): boolean {
  const providedKey = request.headers.get("x-api-key");
  const actualKey = process.env.LEADS_API_KEY;

  if (!providedKey || !actualKey) {
    return false;
  }

  const providedBuffer = Buffer.from(providedKey);
  const actualBuffer = Buffer.from(actualKey);

  if (providedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, actualBuffer);
}
