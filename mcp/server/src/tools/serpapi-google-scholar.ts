// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  googleScholarInputSchema,
  googleScholarInputRawShape,
} from "../schemas/google-scholar.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Search Google Scholar via SerpApi for academic papers. Returns organic_results with title,",
  "authors, publication info, snippet, citation count, and links. Supports country (gl) and language (hl).",
].join(" ");

export async function handleGoogleScholar(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(
      googleScholarInputSchema,
      args,
      "serpapi_google_scholar",
    );
    const result = await client.googleScholar(params);
    return toToolContent(result, `query "${params.q}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_google_scholar",
    {
      description: DESCRIPTION,
      inputSchema: googleScholarInputRawShape,
    },
    (args: unknown) => handleGoogleScholar(client, args),
  );
}
