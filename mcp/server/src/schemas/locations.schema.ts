import { z } from "zod";

/** Input schema for the SerpApi location lookup (/locations.json). */
export const locationsInputSchema = z.object({
  q: z
    .string()
    .max(256, "q is too long")
    .transform((s) => s.trim())
    .optional()
    .describe(
      "Location name prefix to search for, e.g. 'Austin' or 'Paris'. Omit to list top locations.",
    ),
  limit: z.coerce
    .number()
    .int("limit must be an integer")
    .min(1, "limit must be >= 1")
    .max(100, "limit must be <= 100")
    .default(10)
    .describe("Maximum number of locations to return (1-100, default 10)."),
});

export type LocationsInput = z.infer<typeof locationsInputSchema>;
export const locationsInputRawShape = locationsInputSchema.shape;
