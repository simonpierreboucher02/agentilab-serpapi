// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  googleImagesInputSchema,
  googleImagesInputRawShape,
} from "../schemas/google-images.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Search Google Images via SerpApi. Returns images_results with thumbnail, original image URL,",
  "title, and source page. Supports location, country (gl), and language (hl).",
].join(" ");

export async function handleGoogleImages(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(googleImagesInputSchema, args, "serpapi_google_images");
    const result = await client.googleImages(params);
    return toToolContent(result, `query "${params.q}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_google_images",
    {
      description: DESCRIPTION,
      inputSchema: googleImagesInputRawShape,
    },
    (args: unknown) => handleGoogleImages(client, args),
  );
}
