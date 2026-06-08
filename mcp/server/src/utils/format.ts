/**
 * Shared formatting for tool results so every tool returns consistent,
 * agent-friendly MCP content — including a clear note when the API returns
 * an empty result set (a common SerpApi outcome for queries that match no
 * results) rather than a bare `[]` or a result object whose main array is empty.
 */

export interface ToolTextResult {
  // Index signature keeps this structurally compatible with the MCP SDK's
  // tool-handler return type.
  [key: string]: unknown;
  content: { type: "text"; text: string }[];
}

/**
 * Result blocks that, when present and empty, indicate "no results" for a
 * SerpApi search response. `organic_results` is the primary block; the others
 * cover engine-specific main arrays.
 */
const RESULT_ARRAY_KEYS = [
  "organic_results",
  "news_results",
  "images_results",
  "local_results",
  "shopping_results",
  "video_results",
  "scholar_results",
] as const;

/**
 * Determine whether a SerpApi response object carries any meaningful results.
 * A response with no recognized result array (e.g. account info or a knowledge
 * graph) is treated as "has results" and passed through untouched.
 */
function hasResults(obj: Record<string, unknown>): boolean {
  let sawArray = false;
  for (const key of RESULT_ARRAY_KEYS) {
    const value = obj[key];
    if (Array.isArray(value)) {
      sawArray = true;
      if (value.length > 0) {
        return true;
      }
    }
  }
  // If we saw recognized result arrays and none had items, it's empty.
  // If we saw none at all, the response carries other data — pass it through.
  return !sawArray;
}

function emptyNote(context?: string): ToolTextResult {
  const payload = {
    note:
      `No results were returned${context ? ` for ${context}` : ""}. ` +
      "The query may be too narrow or misspelled, unsupported by this engine, " +
      "or restricted by the location/language parameters. Try broadening the query " +
      "or adjusting gl/hl/location.",
    results: [],
  };
  return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] };
}

/**
 * Render any SerpApi result into MCP tool content. Empty arrays and search
 * objects whose main result block is empty become an explanatory note;
 * everything else (objects with data, non-empty arrays) is serialized verbatim.
 */
export function toToolContent(result: unknown, context?: string): ToolTextResult {
  if (Array.isArray(result) && result.length === 0) {
    return emptyNote(context);
  }

  if (result && typeof result === "object" && !Array.isArray(result)) {
    if (!hasResults(result as Record<string, unknown>)) {
      return emptyNote(context);
    }
  }

  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
}
