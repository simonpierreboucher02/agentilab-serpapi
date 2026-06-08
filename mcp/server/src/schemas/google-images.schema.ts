import { z } from "zod";
import { queryField, locationField, glField, hlField, numField } from "./common.js";

/** Input schema for Google Images (engine=google_images). */
export const googleImagesInputSchema = z.object({
  q: queryField("Image search query, e.g. 'golden retriever puppy'. Required."),
  location: locationField(),
  gl: glField(),
  hl: hlField(),
  num: numField(),
});

export type GoogleImagesInput = z.infer<typeof googleImagesInputSchema>;
export const googleImagesInputRawShape = googleImagesInputSchema.shape;
