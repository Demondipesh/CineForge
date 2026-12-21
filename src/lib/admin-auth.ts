import { timingSafeEqual } from "node:crypto";

export function isAdminConfigured() {
  return Boolean(process.env.CINEFORGE_ADMIN_TOKEN);
}

export function isAuthorizedAdmin(request: Request) {
  const expected = process.env.CINEFORGE_ADMIN_TOKEN;
  const provided = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!expected || !provided) return false;

  const expectedBytes = Buffer.from(expected);
  const providedBytes = Buffer.from(provided);
  return expectedBytes.length === providedBytes.length && timingSafeEqual(expectedBytes, providedBytes);
}
