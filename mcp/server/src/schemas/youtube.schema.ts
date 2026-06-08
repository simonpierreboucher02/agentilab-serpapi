import { z } from "zod";
import { queryField, glField, hlField } from "./common.js";

/** Input schema for YouTube Search (engine=youtube). */
export const youtubeInputSchema = z.object({
  search_query: queryField(
    "YouTube search query, e.g. 'lo-fi study music'. Required.",
  ),
  gl: glField(),
  hl: hlField(),
});

export type YouTubeInput = z.infer<typeof youtubeInputSchema>;
export const youtubeInputRawShape = youtubeInputSchema.shape;
