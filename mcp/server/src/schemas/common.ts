import { z } from "zod";

/**
 * Shared, reusable Zod field builders so every tool validates input the same way.
 * Centralizing these keeps validation robust and consistent across SerpApi engines.
 */

/** A free-text search query: trimmed and length-checked. */
export function queryField(description: string) {
  return z
    .string()
    .min(1, "query is required")
    .max(2048, "query is too long")
    .transform((s) => s.trim())
    .refine((s) => s.length > 0, { message: "query is required" })
    .describe(description);
}

/** Optional Google geographic location string (e.g. "Austin, Texas, United States"). */
export function locationField() {
  return z
    .string()
    .max(256, "location is too long")
    .transform((s) => s.trim())
    .optional()
    .describe(
      "Geographic location to originate the search from, e.g. 'Austin, Texas, United States'. Resolve names with serpapi_locations.",
    );
}

/** Optional two-letter country code (gl), e.g. "us", "fr". */
export function glField() {
  return z
    .string()
    .regex(/^[a-z]{2}$/i, "gl must be a two-letter country code, e.g. 'us'")
    .transform((s) => s.toLowerCase())
    .optional()
    .describe("Country code (gl) for the search, e.g. 'us', 'fr', 'de'.");
}

/** Optional two-letter language code (hl), e.g. "en", "fr". */
export function hlField() {
  return z
    .string()
    .regex(/^[a-z]{2}$/i, "hl must be a two-letter language code, e.g. 'en'")
    .transform((s) => s.toLowerCase())
    .optional()
    .describe("Language code (hl) for the search, e.g. 'en', 'fr', 'es'.");
}

/** Optional bounded result count (num). */
export function numField() {
  return z.coerce
    .number()
    .int("num must be an integer")
    .min(1, "num must be >= 1")
    .max(100, "num must be <= 100")
    .optional()
    .describe("Number of results to return (1-100). Engine support varies.");
}

/** Optional non-negative pagination offset (start). */
export function startField() {
  return z.coerce
    .number()
    .int("start must be an integer")
    .min(0, "start must be >= 0")
    .optional()
    .describe("Result offset for pagination (0-based). Engine support varies.");
}

/** Optional device profile for the search. */
export function deviceField() {
  return z
    .enum(["desktop", "mobile", "tablet"])
    .optional()
    .describe("Device to emulate: 'desktop' (default), 'mobile', or 'tablet'.");
}
