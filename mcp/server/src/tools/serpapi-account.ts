// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { SerpApiClient } from "../serpapi-client.js";
import {
  accountInputSchema,
  accountInputRawShape,
} from "../schemas/account.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { redactObject } from "../utils/sanitize.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Get SerpApi account information for the configured API key: plan name, searches per month,",
  "remaining searches this month and total, this-month usage, and this-hour search count.",
  "Use this to check quota before running batches of searches.",
].join(" ");

export async function handleAccount(client: SerpApiClient, args: unknown) {
  try {
    validateInput(accountInputSchema, args ?? {}, "serpapi_account");
    const result = await client.account();
    // SerpApi's /account.json echoes the api_key back in the body — redact it
    // (and any other credential-like field) before returning to the model.
    return toToolContent(redactObject(result), "account");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: SerpApiClient): void {
  server.registerTool(
    "serpapi_account",
    {
      description: DESCRIPTION,
      inputSchema: accountInputRawShape,
    },
    (args: unknown) => handleAccount(client, args),
  );
}
