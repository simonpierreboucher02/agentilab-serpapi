// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  searchInputSchema,
  searchInputRawShape,
} from "../schemas/search.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generic SerpApi search — reach ANY of SerpApi's 45+ search engines via the `engine` identifier",
  "plus an engine-specific `params` map. Use this for engines without a dedicated tool, e.g.",
  "'bing', 'duckduckgo', 'baidu', 'yahoo', 'yandex', 'ebay', 'walmart', 'home_depot',",
  "'google_trends', 'google_jobs', 'google_finance', 'google_flights', 'google_videos'.",
  "Set `params` with the right query key for the engine (most use `q`; youtube uses `search_query`,",
  "walmart/home_depot use `query`, google_maps uses `q`+`ll`). The api_key is added automatically.",
].join(" ");

/**
 * Pure tool handler — validates input, calls the client, and returns MCP tool
 * content. Exported so it can be unit-tested without an McpServer.
 */
export async function handleSearch(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(searchInputSchema, args, "serpapi_search");
    const result = await client.search({ engine: params.engine, params: params.params });
    return toToolContent(result, `engine "${params.engine}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_search",
    {
      description: DESCRIPTION,
      inputSchema: searchInputRawShape,
    },
    (args: unknown) => handleSearch(client, args),
  );
}
