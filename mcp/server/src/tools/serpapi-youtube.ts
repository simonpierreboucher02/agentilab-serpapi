// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  youtubeInputSchema,
  youtubeInputRawShape,
} from "../schemas/youtube.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Search YouTube via SerpApi. Returns video_results with title, channel, views, published date,",
  "duration, and link. Use `search_query` for the query. Supports country (gl) and language (hl).",
].join(" ");

export async function handleYouTube(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(youtubeInputSchema, args, "serpapi_youtube");
    const result = await client.youtube(params);
    return toToolContent(result, `query "${params.search_query}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_youtube",
    {
      description: DESCRIPTION,
      inputSchema: youtubeInputRawShape,
    },
    (args: unknown) => handleYouTube(client, args),
  );
}
