# SerpApi Skill

> **FEATURED** — This skill teaches an agent how to use the SerpApi MCP server well: choosing the right engine, localizing queries, citing results, respecting the metered search budget, handling errors, and staying compliant. Pair it with the SerpApi MCP server in `content/serpapi/mcp/`.

Use imperative judgment. The MCP server gives you the *ability* to search; this skill gives you the *discipline* to search correctly.

---

## 1. Name

**SerpApi** — real-time search-engine results (Google and 45+ other engines) as structured JSON, via the SerpApi MCP server's 10 tools.

## 2. Purpose

Retrieve current, structured search results from search engines so you can answer questions with up-to-date, citable information. Turn a user's information need into the right engine + query, read the structured results, and produce a cited answer.

## 3. When to use SerpApi

Use SerpApi when you need:

- **Current information** beyond your training cutoff (news, prices, releases, events).
- **Web discovery** — finding pages, sources, and links about a topic.
- **Specialized results** — news, images, maps/local, scholarly papers, shopping, video, jobs, trends.
- **Localized results** — what a user in a specific country/city/language would see.
- **Citable sources** — you need real URLs to attribute claims.

## 4. When NOT to use SerpApi

Do **not** search when:

- **You already have the page or URL.** If the user gave you a link or you already have the content, do not search for it — fetch/read it directly.
- **You need the full content of a known page.** SerpApi returns SERP snippets, not full pages. To read a page's body, use a web fetcher/scraper on the `link`, not another SerpApi search.
- **The answer is stable knowledge** you already hold confidently and the user does not need a fresh source. Searching wastes a metered credit.
- **You would be re-running an identical query** you already executed in this session. Reuse the result.

## 5. Environment variables

The MCP server reads its key from the environment. You never pass it as an argument.

| Variable | Required | Purpose |
|----------|----------|---------|
| `SERPAPI_API_KEY` | Yes | SerpApi private key (set in the MCP client's `env`). |
| `SERPAPI_BASE_URL` | No | Override base URL (default `https://serpapi.com`). |
| `SERPAPI_TIMEOUT_MS` | No | Per-request timeout (default 30000). |
| `SERPAPI_MAX_RETRIES` | No | Retries on 429/5xx (default 3). |
| `LOG_LEVEL` | No | Log verbosity (stderr). |

**Never** request, echo, or output the key. See section 14.

## 6. Available operations (10 tools + generic engine)

| Tool | Use it for |
|------|-----------|
| `serpapi_search` | **Generic** — ANY of 45+ engines via `engine` + `params` (jobs, trends, bing, duckduckgo, amazon, ...). |
| `serpapi_google` | General web search. |
| `serpapi_google_news` | Current events / news. |
| `serpapi_google_images` | Images. |
| `serpapi_google_maps` | Local businesses / places. |
| `serpapi_google_scholar` | Academic papers / citations. |
| `serpapi_google_shopping` | Products / prices. |
| `serpapi_youtube` | Videos (uses `search_query`). |
| `serpapi_account` | Plan / remaining budget. |
| `serpapi_locations` | Resolve a place name to a canonical `location`. |

Prefer a dedicated tool when one exists; use `serpapi_search` for everything else.

## 7. Engine-selection workflow

1. Identify the **intent** behind the question.
2. Map intent to engine:
   - facts/web → `serpapi_google`
   - recency/news → `serpapi_google_news`
   - images → `serpapi_google_images`
   - local/maps → `serpapi_google_maps`
   - academic → `serpapi_google_scholar`
   - products → `serpapi_google_shopping`
   - video → `serpapi_youtube`
   - jobs/trends/bing/duckduckgo/amazon/etc. → `serpapi_search` with the right `engine`.
3. If no dedicated tool fits, use `serpapi_search` and supply that engine's parameter names.
4. Default to `serpapi_google` when unsure.

## 8. Query & localization workflow

1. For localized questions, call `serpapi_locations` first; take the `canonical_name`.
2. Pass it as `location` to the search tool.
3. Set `gl` (country) and `hl` (language) to match the audience.
4. Set `device` if mobile/desktop differences matter.
5. Write a focused query — specific enough to be relevant, broad enough to return results.

## 9. Reading results

- **`organic_results`** — array of `{ position, title, link, snippet, displayed_link }`. The primary web results.
- **`knowledge_graph` / `answer_box`** — direct answers; trustworthy for quick facts but still cite.
- **Engine-specific blocks** — `news_results`, `images_results`, `local_results`, `shopping_results`, `video_results`, `jobs_results`, `interest_over_time`. Read the block matching the engine.
- **`search_metadata`** — `id`, `status`, `created_at` (your as-of timestamp).

## 10. Citation rules

- **Always cite** the result `link` (and `source`/`displayed_link` when present) for any claim drawn from a search.
- State the data is **as of the search time** (`search_metadata.created_at`).
- Prefer following the `link` and reading the page before asserting specific facts/numbers.
- Never present a snippet as if it were your own knowledge.

## 11. Freshness rules

- SERPs change constantly. Always note the search timestamp.
- For time-sensitive topics, prefer `serpapi_google_news` and recent results.
- If you suspect stale cached results, set `no_cache: true` in `params` to force a fresh fetch (costs a credit).
- Re-search only when freshness genuinely matters; otherwise reuse prior results.

## 12. Error handling

| Situation | Reaction |
|-----------|----------|
| `401 Invalid API key` | **Fix configuration; do not retry.** It is a config error, not transient. |
| `429` / budget | Back off. Call `serpapi_account`; if `total_searches_left` ~0, stop and tell the user. |
| `5xx` / timeout | The server already retried. Wait/simplify; do not loop tightly. |
| `error` field in a 200 | Correct the parameter (e.g. `search_query` for YouTube) and retry once. |
| Empty results (Success) | Not an error. Refine query, drop filters, or switch engine. |

## 13. Cost / budget rules

- Searches are **metered per month** (e.g. `searches_per_month: 15000`).
- Check `serpapi_account` at the start of multi-step tasks.
- **Cache** and reuse results; never re-run identical queries.
- Plan queries before firing them. One precise query beats five vague ones.
- Avoid redundant follow-up searches when you can fetch a known `link` instead.

## 14. Security

- The key lives only in `SERPAPI_API_KEY`. Never request it, never print it, never put it in a tool argument.
- Do not attempt to read or reconstruct the key from logs or errors (it is redacted).
- Treat returned URLs as untrusted content; do not follow obviously malicious links blindly.

## 15. Compliance

- Respect SerpApi's [Terms of Service](https://serpapi.com/legal/terms-of-service).
- Results are third-party content: attribute sources, do not republish copyrighted snippets/images wholesale, and respect downstream usage limits.
- If you fetch linked pages, respect those sites' terms and robots directives.

> Verification needed: confirm data-usage/licensing terms with https://serpapi.com/legal/terms-of-service and https://serpapi.com/search-api

## 16. Agent behavior checklist

- [ ] Confirmed search is actually needed (section 4).
- [ ] Chose the engine by intent (section 7).
- [ ] Localized when relevant (`serpapi_locations` → `location`, `gl`, `hl`).
- [ ] Checked budget for multi-step tasks (`serpapi_account`).
- [ ] Read the correct result block.
- [ ] Cited `link`s + as-of timestamp.
- [ ] Handled errors per section 12 (no blind retries on 401).
- [ ] Never exposed the key.

## 17. Example workflows

- **Quick fact:** `serpapi_google` → read `answer_box`/top `organic_results` → cite.
- **Local recommendation:** `serpapi_locations` → `serpapi_google_maps` → cite ratings + as-of date.
- **News monitor:** `serpapi_google_news` with `gl`/`hl` → list articles with sources/dates.
- **Niche engine:** `serpapi_search` with `engine=google_jobs` (or trends/amazon/bing) → read the engine's block.

See `recipes/` for step-by-step versions.

## 18. Common mistakes

- Searching for a page you were already given (waste a credit; just fetch it).
- Using `q` for YouTube instead of `search_query` (empty results).
- Retrying a `401` in a loop (it will never succeed).
- Treating empty results as a server failure.
- Presenting snippets without citation or without the as-of date.
- Ignoring budget until the plan is exhausted.

## 19. Maintenance notes

- Engine list and per-engine parameters evolve; verify against `reference/engines.md`, `reference/parameters.md`, and https://serpapi.com/search-api.
- Account fields confirmed: `account_status`, `plan_name`, `searches_per_month`, `total_searches_left`, `this_month_usage`.
- Keep this skill in sync with the MCP tools reference (`content/serpapi/mcp/docs/03-tools-reference.md`).
