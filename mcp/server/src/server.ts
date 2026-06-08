/**
 * MCP server assembly.
 *
 * NOTE: MCP SDK import paths may differ by @modelcontextprotocol/sdk version;
 * adjust imports if your installed version differs.
 *
 * Tool-module convention (followed by src/tools/*):
 *   Each tool module exports a `register(server: McpServer, client: SerpApiClient)`
 *   function that registers exactly one tool on the provided server instance.
 *   This file imports those `register` functions and invokes each one.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { SerpApiClient } from "./serpapi-client.js";
import { logger } from "./logger.js";

import { register as registerSearch } from "./tools/serpapi-search.js";
import { register as registerGoogle } from "./tools/serpapi-google.js";
import { register as registerGoogleNews } from "./tools/serpapi-google-news.js";
import { register as registerGoogleImages } from "./tools/serpapi-google-images.js";
import { register as registerGoogleMaps } from "./tools/serpapi-google-maps.js";
import { register as registerGoogleScholar } from "./tools/serpapi-google-scholar.js";
import { register as registerGoogleShopping } from "./tools/serpapi-google-shopping.js";
import { register as registerYouTube } from "./tools/serpapi-youtube.js";
import { register as registerAccount } from "./tools/serpapi-account.js";
import { register as registerLocations } from "./tools/serpapi-locations.js";

export const SERVER_NAME = "serpapi-mcp";
export const SERVER_VERSION = "1.0.0";

/**
 * Create and configure an {@link McpServer} with all SerpApi tools registered
 * against the supplied client.
 */
export function createServer(client: SerpApiClient): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Each register() attaches one tool to the server.
  registerSearch(server, client);
  registerGoogle(server, client);
  registerGoogleNews(server, client);
  registerGoogleImages(server, client);
  registerGoogleMaps(server, client);
  registerGoogleScholar(server, client);
  registerGoogleShopping(server, client);
  registerYouTube(server, client);
  registerAccount(server, client);
  registerLocations(server, client);

  logger.info("tools registered", {
    server: SERVER_NAME,
    version: SERVER_VERSION,
    tools: [
      "serpapi_search",
      "serpapi_google",
      "serpapi_google_news",
      "serpapi_google_images",
      "serpapi_google_maps",
      "serpapi_google_scholar",
      "serpapi_google_shopping",
      "serpapi_youtube",
      "serpapi_account",
      "serpapi_locations",
    ],
  });

  return server;
}
