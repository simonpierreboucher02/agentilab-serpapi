import { z } from "zod";
import {
  queryField,
  locationField,
  glField,
  hlField,
  numField,
  startField,
  deviceField,
} from "./common.js";

/** Input schema for Google Search (engine=google). */
export const googleInputSchema = z.object({
  q: queryField("Search query, e.g. 'best coffee in Austin'. Required."),
  location: locationField(),
  gl: glField(),
  hl: hlField(),
  num: numField(),
  start: startField(),
  device: deviceField(),
  google_domain: z
    .string()
    .max(64, "google_domain is too long")
    .transform((s) => s.trim().toLowerCase())
    .optional()
    .describe("Google domain to use, e.g. 'google.com', 'google.fr'."),
});

export type GoogleInput = z.infer<typeof googleInputSchema>;
export const googleInputRawShape = googleInputSchema.shape;
