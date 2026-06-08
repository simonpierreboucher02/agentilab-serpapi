// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  googleInputSchema,
  googleInputRawShape,
} from "../schemas/google.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Run a Google web search via SerpApi and get structured results: organic_results,",
  "knowledge_graph, related_questions, and answer boxes when present. Supports location,",
  "country (gl), language (hl), result count (num), pagination (start), device, and google_domain.",
  "Use this for general web search; use serpapi_google_news/images/shopping/scholar for those verticals.",
].join(" ");

export async function handleGoogle(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(googleInputSchema, args, "serpapi_google");
    const result = await client.google(params);
    return toToolContent(result, `query "${params.q}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_google",
    {
      description: DESCRIPTION,
      inputSchema: googleInputRawShape,
    },
    (args: unknown) => handleGoogle(client, args),
  );
}
