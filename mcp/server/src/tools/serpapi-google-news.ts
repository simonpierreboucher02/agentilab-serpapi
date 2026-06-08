// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  googleNewsInputSchema,
  googleNewsInputRawShape,
} from "../schemas/google-news.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Search Google News via SerpApi for recent articles on a topic. Returns news_results with",
  "title, link, source, date, and snippet. Supports location, country (gl), and language (hl).",
].join(" ");

export async function handleGoogleNews(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(googleNewsInputSchema, args, "serpapi_google_news");
    const result = await client.googleNews(params);
    return toToolContent(result, `query "${params.q}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_google_news",
    {
      description: DESCRIPTION,
      inputSchema: googleNewsInputRawShape,
    },
    (args: unknown) => handleGoogleNews(client, args),
  );
}
