import { z } from "zod";
import { queryField, locationField, glField, hlField, numField } from "./common.js";

/** Input schema for Google Shopping (engine=google_shopping). */
export const googleShoppingInputSchema = z.object({
  q: queryField("Shopping search query, e.g. 'noise cancelling headphones'. Required."),
  location: locationField(),
  gl: glField(),
  hl: hlField(),
  num: numField(),
});

export type GoogleShoppingInput = z.infer<typeof googleShoppingInputSchema>;
export const googleShoppingInputRawShape = googleShoppingInputSchema.shape;
