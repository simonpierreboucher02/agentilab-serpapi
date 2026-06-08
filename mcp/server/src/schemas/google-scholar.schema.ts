import { z } from "zod";
import { queryField, locationField, glField, hlField, numField } from "./common.js";

/** Input schema for Google Scholar (engine=google_scholar). */
export const googleScholarInputSchema = z.object({
  q: queryField("Scholar search query, e.g. 'transformer neural networks'. Required."),
  location: locationField(),
  gl: glField(),
  hl: hlField(),
  num: numField(),
});

export type GoogleScholarInput = z.infer<typeof googleScholarInputSchema>;
export const googleScholarInputRawShape = googleScholarInputSchema.shape;
