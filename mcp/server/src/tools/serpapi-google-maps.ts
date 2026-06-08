// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  googleMapsInputSchema,
  googleMapsInputRawShape,
} from "../schemas/google-maps.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Search Google Maps via SerpApi for local businesses and places. Returns local_results with name,",
  "address, rating, reviews, phone, GPS coordinates, and place_id. Pass `ll` (e.g. '@40.7,-74,14z')",
  "to anchor the search near a point, or `type:'place'` for a specific place. Supports gl and hl.",
].join(" ");

export async function handleGoogleMaps(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(googleMapsInputSchema, args, "serpapi_google_maps");
    const result = await client.googleMaps(params);
    return toToolContent(result, `query "${params.q}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_google_maps",
    {
      description: DESCRIPTION,
      inputSchema: googleMapsInputRawShape,
    },
    (args: unknown) => handleGoogleMaps(client, args),
  );
}
