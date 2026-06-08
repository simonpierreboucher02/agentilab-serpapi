# Glossary

| Term | Definition |
|------|------------|
| **SERP** | Search Engine Results Page — the page a search engine returns for a query. SerpApi scrapes and parses these. |
| **Engine** | The SerpApi parameter (`engine=`) that selects which search source to scrape (e.g. `google`, `bing`, `google_news`). Determines which result blocks come back. |
| **`organic_results`** | The non-paid, ranked search results (title, link, snippet, position). The primary block for most web engines. |
| **`news_results`** | Article results returned by news engines (`google_news`, `bing_news`). |
| **`images_results`** | Image results (thumbnail, original, source) for image engines. |
| **`local_results`** | Business/place listings returned by `google_maps` / `google_local`. |
| **`shopping_results`** | Product listings returned by shopping engines. |
| **`knowledge_graph`** | The structured info panel Google sometimes shows (entity facts). Present only when shown. |
| **`related_questions`** | Google's "People also ask" expandable questions. |
| **`related_searches`** | Suggested related query terms. |
| **`answer_box`** | Google's featured-snippet / direct-answer block. |
| **`search_metadata`** | Per-request metadata: `id`, `status`, timing, archive endpoint. |
| **`search_parameters`** | An echo of the parameters you sent. |
| **`search_information`** | Summary stats (total results, displayed query, etc.). |
| **`search_metadata.id`** | Unique ID for a search; used to retrieve it from the archive. |
| **`status`** | `Success`, `Processing`, or `Error` (in `search_metadata`). |
| **Location** | A canonical geographic name (from `/locations.json`) passed as `location=` to localize results. |
| **`ll`** | Latitude/longitude + zoom for map searches, format `@lat,long,zoomz`. |
| **`gl`** | Two-letter country code for geo-targeting (e.g. `us`). |
| **`hl`** | Two-letter UI language code (e.g. `en`). |
| **`num` / `start`** | Page size and offset for pagination. |
| **`serpapi_pagination`** | Block with ready-made next/other-page URLs. |
| **Async** | Mode (`async=true`) that returns immediately; the result is fetched later from the archive. |
| **Search archive** | Storage of past results, retrievable at `/searches/{id}.json` (alias `/search-archive/{id}.json`). |
| **`no_cache`** | Parameter (`no_cache=true`) that forces a fresh scrape and bills as a search. |
| **`api_key`** | Your private SerpApi key, passed as a query parameter for auth. |
| **Searches per month** | The metered unit SerpApi plans are billed on. |
| **`/account.json`** | Endpoint returning plan and usage info. |
| **`/locations.json`** | Endpoint resolving location names (no key required). |

## See also

- [FAQ](./02-faq.md)
- [Links](./04-links.md)
