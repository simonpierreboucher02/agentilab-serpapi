// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  locationsInputSchema,
  locationsInputRawShape,
} from "../schemas/locations.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Look up SerpApi canonical locations by name. Returns an array of locations with id,",
  "canonical_name, country_code, target_type, reach, and GPS coordinates. Use the resulting",
  "canonical_name as the `location` parameter for Google-family searches. No API key required.",
].join(" ");

export async function handleLocations(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(locationsInputSchema, args ?? {}, "serpapi_locations");
    const result = await client.locations(params);
    return toToolContent(result, params.q ? `location "${params.q}"` : "locations");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_locations",
    {
      description: DESCRIPTION,
      inputSchema: locationsInputRawShape,
    },
    (args: unknown) => handleLocations(client, args),
  );
}
