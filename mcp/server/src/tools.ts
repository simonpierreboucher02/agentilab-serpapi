/**
 * Barrel module for all SerpApi MCP tools.
 *
 * Each tool module exports:
 *   - `handle<Name>(client, args)` — a pure, testable handler that validates
 *     input, calls the SerpApi client, and returns MCP tool content (or a
 *     redacted `toToolError` result on failure).
 *   - `register(server, client)` — binds the tool onto an McpServer instance.
 *
 * Import the pure handlers from here for unit testing, and the `register`
 * functions (via ./server.ts) when assembling the live server.
 */

export {
  handleSearch,
  register as registerSearch,
} from "./tools/serpapi-search.js";
export {
  handleGoogle,
  register as registerGoogle,
} from "./tools/serpapi-google.js";
export {
  handleGoogleNews,
  register as registerGoogleNews,
} from "./tools/serpapi-google-news.js";
export {
  handleGoogleImages,
  register as registerGoogleImages,
} from "./tools/serpapi-google-images.js";
export {
  handleGoogleMaps,
  register as registerGoogleMaps,
} from "./tools/serpapi-google-maps.js";
export {
  handleGoogleScholar,
  register as registerGoogleScholar,
} from "./tools/serpapi-google-scholar.js";
export {
  handleGoogleShopping,
  register as registerGoogleShopping,
} from "./tools/serpapi-google-shopping.js";
export {
  handleYouTube,
  register as registerYouTube,
} from "./tools/serpapi-youtube.js";
export {
  handleAccount,
  register as registerAccount,
} from "./tools/serpapi-account.js";
export {
  handleLocations,
  register as registerLocations,
} from "./tools/serpapi-locations.js";
