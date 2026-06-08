import { z } from "zod";
import { queryField, glField, hlField } from "./common.js";

/** Input schema for Google Maps (engine=google_maps). */
export const googleMapsInputSchema = z.object({
  q: queryField("Maps search query, e.g. 'coffee shops' or a place name. Required."),
  ll: z
    .string()
    .max(64, "ll is too long")
    .transform((s) => s.trim())
    .refine((s) => /^@-?\d+(\.\d+)?,-?\d+(\.\d+)?,\d+(\.\d+)?z$/.test(s), {
      message:
        "ll must be a GPS+zoom string like '@40.7455096,-74.0083012,14z'.",
    })
    .optional()
    .describe("GPS coordinates and zoom, e.g. '@40.7455096,-74.0083012,14z'."),
  type: z
    .enum(["search", "place"])
    .optional()
    .describe("Result type: 'search' (default) or 'place' for a specific place."),
  gl: glField(),
  hl: hlField(),
});

export type GoogleMapsInput = z.infer<typeof googleMapsInputSchema>;
export const googleMapsInputRawShape = googleMapsInputSchema.shape;
