/**
 * Central runtime config. Values come from Next's env files:
 *
 *   npm run dev     → .env.development  (+ .env.development.local)
 *   npm run build   → .env.production   (+ .env.production.local)
 *
 * NEXT_PUBLIC_* values are baked into the bundle at BUILD time, so change
 * them and rebuild/redeploy. On Vercel, set them in Project → Settings →
 * Environment Variables instead of committing real values.
 */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const IS_PRODUCTION = process.env.NODE_ENV === "production";

/** Product images may be absolute URLs or paths served by the API (/uploads/...). */
export function mediaUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
