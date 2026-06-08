import { z } from "zod";
import { queryField, locationField, glField, hlField, numField } from "./common.js";

/** Input schema for Google News (engine=google_news). */
export const googleNewsInputSchema = z.object({
  q: queryField("News search query, e.g. 'artificial intelligence'. Required."),
  location: locationField(),
  gl: glField(),
  hl: hlField(),
  num: numField(),
});

export type GoogleNewsInput = z.infer<typeof googleNewsInputSchema>;
export const googleNewsInputRawShape = googleNewsInputSchema.shape;
