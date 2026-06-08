import { z } from "zod";

/**
 * Input schema for the generic SerpApi search tool. Reaches ANY engine via the
 * `engine` identifier plus a free-form `params` map. The engine is validated to
 * a safe slug shape (lowercase letters, digits, underscores).
 */
export const searchInputSchema = z.object({
  engine: z
    .string()
    .min(1, "engine is required")
    .max(64)
    .transform((s) => s.trim().toLowerCase())
    .refine((s) => /^[a-z][a-z0-9_]+$/.test(s), {
      message:
        "Invalid engine. Use a SerpApi engine slug like 'google', 'google_news', 'bing', 'youtube', 'walmart' (lowercase letters, digits, underscores).",
    })
    .describe(
      "SerpApi engine identifier, e.g. 'google', 'google_news', 'google_images', 'google_maps', 'google_scholar', 'google_shopping', 'google_trends', 'google_jobs', 'google_finance', 'youtube', 'bing', 'duckduckgo', 'baidu', 'yahoo', 'yandex', 'ebay', 'walmart', 'home_depot'. Required.",
    ),
  params: z
    .record(z.union([z.string(), z.number(), z.boolean()]))
    .optional()
    .describe(
      "Engine-specific parameters, e.g. { q: 'coffee', location: 'Austin, Texas', gl: 'us', hl: 'en', num: 10 }. The api_key is added automatically.",
    ),
});

export type SearchInput = z.infer<typeof searchInputSchema>;
export const searchInputRawShape = searchInputSchema.shape;
