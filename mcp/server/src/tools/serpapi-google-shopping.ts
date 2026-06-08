// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  googleShoppingInputSchema,
  googleShoppingInputRawShape,
} from "../schemas/google-shopping.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Search Google Shopping via SerpApi for products. Returns shopping_results with title, price,",
  "source/merchant, rating, and product link. Supports location, country (gl), and language (hl).",
].join(" ");

export async function handleGoogleShopping(client: SerpApiClient, args: unknown) {
  try {
    const params = validateInput(
      googleShoppingInputSchema,
      args,
      "serpapi_google_shopping",
    );
    const result = await client.googleShopping(params);
    return toToolContent(result, `query "${params.q}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_google_shopping",
    {
      description: DESCRIPTION,
      inputSchema: googleShoppingInputRawShape,
    },
    (args: unknown) => handleGoogleShopping(client, args),
  );
}
