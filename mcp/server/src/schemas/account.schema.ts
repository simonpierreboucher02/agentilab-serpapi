import { z } from "zod";

/**
 * Input schema for the SerpApi account tool. The endpoint takes no parameters
 * beyond the API key (added automatically), so the schema is an empty object.
 */
export const accountInputSchema = z.object({});

export type AccountInput = z.infer<typeof accountInputSchema>;
export const accountInputRawShape = accountInputSchema.shape;
