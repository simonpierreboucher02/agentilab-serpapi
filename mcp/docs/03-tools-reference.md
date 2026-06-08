# 03 — Tools Reference

> **FEATURED** — Complete reference for all 10 tools exposed by the SerpApi MCP server.

Every tool returns a JSON object whose shape mirrors the SerpApi response. The common envelope is:

```json
{
  "search_metadata": { "id": "...", "status": "Success", "created_at": "...", "processed_at": "...", "total_time_taken": 1.23 },
  "search_parameters": { "engine": "...", "q": "..." },
  "...engine-specific result blocks...": []
}
```

On failure the tool returns an MCP error result (`isError: true`) with a typed message — see [`05-error-handling.md`](05-error-handling.md). The `api_key` never appears in any output.

---

## 1. `serpapi_search` (generic) — **FEATURED**

**Description.** The universal tool. Reaches **any** of SerpApi's 45+ engines by passing the engine name plus an arbitrary parameter object. It is the escape hatch for engines without a dedicated wrapper (Google Jobs, Google Trends, Bing, DuckDuckGo, Walmart, Amazon, eBay, Baidu, Yandex, Yahoo, and more).

**When to use.** Whenever no dedicated `serpapi_*` tool exists for the engine you need, or when you need full control over the parameter set.

**Maps to.** `GET /search.json?engine=<engine>&<...params>`

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `engine` | string | Yes | — | SerpApi engine id (e.g. `google_jobs`, `google_trends`, `bing`, `duckduckgo`). |
| `params` | object | Yes | — | Key/value pairs forwarded as query parameters for that engine (e.g. `{ "q": "...", "location": "..." }`). |

> Do **not** include `api_key` in `params`; the server injects it.

### Output shape

The native SerpApi response for the chosen engine. Result block names vary by engine (`jobs_results`, `interest_over_time`, `organic_results`, etc.).

### Example A — Google Jobs

Input:

```json
{
  "name": "serpapi_search",
  "arguments": {
    "engine": "google_jobs",
    "params": { "q": "data engineer", "location": "Austin, Texas" }
  }
}
```

Output (abridged):

```json
{
  "search_metadata": { "id": "a1b2", "status": "Success" },
  "search_parameters": { "engine": "google_jobs", "q": "data engineer", "location": "Austin, Texas" },
  "jobs_results": [
    {
      "title": "Senior Data Engineer",
      "company_name": "Acme Analytics",
      "location": "Austin, TX",
      "via": "via LinkedIn",
      "description": "We are hiring a data engineer to ..."
    }
  ]
}
```

### Example B — Google Trends

Input:

```json
{
  "name": "serpapi_search",
  "arguments": {
    "engine": "google_trends",
    "params": { "q": "electric vehicles", "data_type": "TIMESERIES", "geo": "US" }
  }
}
```

Output (abridged):

```json
{
  "search_metadata": { "id": "c3d4", "status": "Success" },
  "search_parameters": { "engine": "google_trends", "q": "electric vehicles", "data_type": "TIMESERIES" },
  "interest_over_time": {
    "timeline_data": [
      { "date": "May 18 - 24, 2025", "values": [ { "query": "electric vehicles", "value": "78" } ] }
    ]
  }
}
```

### Example C — Bing

Input:

```json
{
  "name": "serpapi_search",
  "arguments": {
    "engine": "bing",
    "params": { "q": "site reliability engineering book", "cc": "US" }
  }
}
```

Output (abridged):

```json
{
  "search_metadata": { "status": "Success" },
  "search_parameters": { "engine": "bing", "q": "site reliability engineering book" },
  "organic_results": [
    { "position": 1, "title": "Site Reliability Engineering - Google", "link": "https://sre.google/books/", "snippet": "Free to read online ..." }
  ]
}
```

### Example D — DuckDuckGo

Input:

```json
{
  "name": "serpapi_search",
  "arguments": {
    "engine": "duckduckgo",
    "params": { "q": "open source vector database", "kl": "us-en" }
  }
}
```

Output (abridged):

```json
{
  "search_metadata": { "status": "Success" },
  "search_parameters": { "engine": "duckduckgo", "q": "open source vector database" },
  "organic_results": [
    { "position": 1, "title": "The 8 Best Open Source Vector Databases", "link": "https://example.com/vector-db", "snippet": "Comparison of ..." }
  ]
}
```

### Common errors

| Error | Cause | Reaction |
|-------|-------|----------|
| `401 Invalid API key` | Bad key | Fix key; do not retry |
| Empty result block | Wrong engine param name (`q` vs `search_query`) or over-specific query | Check the engine's parameter names; broaden query |
| `error` field in a 200 response | Engine-specific bad parameter | Read the message; correct `params` |

---

## 2. `serpapi_google`

**Description.** Google web search. Returns organic results plus knowledge graph, answer box, and related questions when present.

**When to use.** General web search; default choice for "find information about X".

**Maps to.** `engine=google`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `q` | string | Yes | — | Search query. |
| `location` | string | No | — | Canonical location string (use `serpapi_locations` to resolve). |
| `gl` | string | No | — | Two-letter country code (e.g. `us`, `fr`). |
| `hl` | string | No | — | Two-letter UI language code (e.g. `en`, `de`). |
| `num` | number | No | `10` | Number of results to return. |
| `start` | number | No | `0` | Result offset for pagination. |
| `device` | string | No | `desktop` | `desktop`, `mobile`, or `tablet`. |
| `google_domain` | string | No | `google.com` | Google domain to query (e.g. `google.fr`). |

### Output shape

```json
{
  "search_metadata": {},
  "search_parameters": {},
  "organic_results": [ { "position": 1, "title": "", "link": "", "snippet": "", "displayed_link": "" } ],
  "knowledge_graph": {},
  "answer_box": {},
  "related_questions": []
}
```

### Example

Input:

```json
{ "name": "serpapi_google", "arguments": { "q": "who won the 2022 world cup", "gl": "us", "hl": "en" } }
```

Output (abridged):

```json
{
  "answer_box": { "type": "organic_result", "title": "2022 FIFA World Cup", "answer": "Argentina" },
  "organic_results": [
    { "position": 1, "title": "2022 FIFA World Cup - Wikipedia", "link": "https://en.wikipedia.org/wiki/2022_FIFA_World_Cup", "snippet": "Argentina won ..." }
  ]
}
```

### Common errors

`401` (bad key), empty `organic_results` (refine query or add `gl`/`hl`).

---

## 3. `serpapi_google_news`

**Description.** Google News articles with publisher, timestamp, and thumbnail.

**When to use.** Current events, recency-sensitive queries, monitoring a topic over time.

**Maps to.** `engine=google_news`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `q` | string | Yes | — | News query. |
| `gl` | string | No | — | Country code. |
| `hl` | string | No | — | Language code. |
| `location` | string | No | — | Canonical location. |

### Output shape

```json
{ "news_results": [ { "position": 1, "title": "", "link": "", "source": { "name": "" }, "date": "", "snippet": "" } ] }
```

### Example

Input: `{ "name": "serpapi_google_news", "arguments": { "q": "openai", "gl": "us", "hl": "en" } }`

Output (abridged):

```json
{ "news_results": [ { "position": 1, "title": "OpenAI announces ...", "link": "https://news.example.com/openai", "source": { "name": "TechDaily" }, "date": "05/30/2026, 09:00 AM" } ] }
```

### Common errors

`401`; empty `news_results` for niche topics (broaden query or switch to `serpapi_google`).

---

## 4. `serpapi_google_images`

**Description.** Google Images results with thumbnails, original image URLs, and source pages.

**When to use.** Finding images, visual references, product photos, logos.

**Maps to.** `engine=google_images`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `q` | string | Yes | — | Image query. |
| `gl` | string | No | — | Country code. |
| `hl` | string | No | — | Language code. |
| `device` | string | No | `desktop` | Device type. |

### Output shape

```json
{ "images_results": [ { "position": 1, "title": "", "thumbnail": "", "original": "", "source": "", "link": "" } ] }
```

### Example

Input: `{ "name": "serpapi_google_images", "arguments": { "q": "golden gate bridge fog" } }`

Output (abridged):

```json
{ "images_results": [ { "position": 1, "title": "Golden Gate in fog", "thumbnail": "https://...", "original": "https://...", "link": "https://source.example.com/photo" } ] }
```

### Common errors

`401`; remember to cite `link`/`source` and respect image licensing.

---

## 5. `serpapi_google_maps`

**Description.** Google Maps local business / place results.

**When to use.** "Near me" / local queries: restaurants, shops, services, addresses, ratings.

**Maps to.** `engine=google_maps`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `q` | string | Yes | — | Place/business query. |
| `ll` | string | No | — | Latitude/longitude/zoom string, e.g. `@40.7455,-74.0083,14z`. |
| `type` | string | No | `search` | `search` or `place`. |
| `gl` | string | No | — | Country code. |
| `hl` | string | No | — | Language code. |

### Output shape

```json
{ "local_results": [ { "position": 1, "title": "", "rating": 4.6, "reviews": 1200, "address": "", "phone": "", "gps_coordinates": {}, "place_id": "" } ] }
```

### Example

Input: `{ "name": "serpapi_google_maps", "arguments": { "q": "coffee", "ll": "@40.7455,-74.0083,14z" } }`

Output (abridged):

```json
{ "local_results": [ { "position": 1, "title": "Blue Bottle Coffee", "rating": 4.5, "reviews": 980, "address": "1 Rockefeller Plaza, New York" } ] }
```

### Common errors

`401`; missing `ll` for ambiguous "near me" queries (provide coordinates or a `location`).

---

## 6. `serpapi_google_scholar`

**Description.** Academic search: papers, authors, citation counts, versions.

**When to use.** Literature review, finding citations, scholarly sources.

**Maps to.** `engine=google_scholar`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `q` | string | Yes | — | Scholarly query. |
| `hl` | string | No | — | Language code. |
| `num` | number | No | `10` | Results count. |
| `start` | number | No | `0` | Offset. |

### Output shape

```json
{ "organic_results": [ { "position": 1, "title": "", "link": "", "publication_info": {}, "inline_links": { "cited_by": { "total": 0, "link": "" } } } ] }
```

### Example

Input: `{ "name": "serpapi_google_scholar", "arguments": { "q": "attention is all you need" } }`

Output (abridged):

```json
{ "organic_results": [ { "position": 1, "title": "Attention is all you need", "link": "https://...", "inline_links": { "cited_by": { "total": 110000 } } } ] }
```

### Common errors

`401`; Scholar can be slow — consider raising `SERPAPI_TIMEOUT_MS`.

---

## 7. `serpapi_google_shopping`

**Description.** Product listings across sellers with prices and ratings.

**When to use.** Price comparison, product discovery, shopping research.

**Maps to.** `engine=google_shopping`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `q` | string | Yes | — | Product query. |
| `gl` | string | No | — | Country code. |
| `hl` | string | No | — | Language code. |
| `location` | string | No | — | Canonical location. |

### Output shape

```json
{ "shopping_results": [ { "position": 1, "title": "", "price": "", "extracted_price": 0, "source": "", "link": "", "rating": 0, "reviews": 0 } ] }
```

### Example

Input: `{ "name": "serpapi_google_shopping", "arguments": { "q": "noise cancelling headphones", "gl": "us" } }`

Output (abridged):

```json
{ "shopping_results": [ { "position": 1, "title": "Sony WH-1000XM5", "price": "$348.00", "extracted_price": 348, "source": "Best Buy", "link": "https://..." } ] }
```

### Common errors

`401`; prices/availability are point-in-time — cite the search timestamp.

---

## 8. `serpapi_youtube`

**Description.** YouTube video search.

**When to use.** Finding videos, channels, tutorials, talks.

**Maps to.** `engine=youtube`. Note the query parameter is **`search_query`**, not `q`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `search_query` | string | Yes | — | YouTube search terms. |
| `gl` | string | No | — | Country code. |
| `hl` | string | No | — | Language code. |

### Output shape

```json
{ "video_results": [ { "position_on_page": 1, "title": "", "link": "", "channel": { "name": "" }, "views": 0, "length": "", "published_date": "" } ] }
```

### Example

Input: `{ "name": "serpapi_youtube", "arguments": { "search_query": "rust async tutorial" } }`

Output (abridged):

```json
{ "video_results": [ { "position_on_page": 1, "title": "Async Rust in 30 minutes", "link": "https://www.youtube.com/watch?v=...", "channel": { "name": "Rustacean" }, "views": 250000 } ] }
```

### Common errors

`401`; using `q` instead of `search_query` (returns empty) — use the correct field.

---

## 9. `serpapi_account`

**Description.** Returns plan and usage info for the configured API key.

**When to use.** Before/after a batch of searches to check remaining budget; to verify the key is valid.

**Maps to.** `GET /account.json`.

### Input schema

No parameters.

### Output shape / example

```json
{
  "account_status": "Active",
  "plan_name": "Production Plan",
  "searches_per_month": 15000,
  "total_searches_left": 14850,
  "this_month_usage": 150
}
```

### Common errors

`401` if the key is invalid (this is a fast way to validate the key).

---

## 10. `serpapi_locations`

**Description.** Resolves a free-text place name into canonical location strings accepted by the `location` parameter of search engines.

**When to use.** Before a localized search, to get the exact `location` value (e.g. turn "Austin" into `"Austin, Texas, United States"`).

**Maps to.** `GET /locations.json`.

### Input schema

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `q` | string | Yes | — | Free-text place name. |
| `limit` | number | No | `5` | Max number of matches. |

### Output shape / example

Input: `{ "name": "serpapi_locations", "arguments": { "q": "Austin", "limit": 2 } }`

Output:

```json
[
  { "name": "Austin, Texas", "canonical_name": "Austin,Texas,United States", "country_code": "US", "target_type": "City" },
  { "name": "Austin, Minnesota", "canonical_name": "Austin,Minnesota,United States", "country_code": "US", "target_type": "City" }
]
```

Use the returned `canonical_name` (or `name`) as the `location` value in subsequent search calls.

### Common errors

`401`; empty array if the place name is unrecognized (try a broader or correctly spelled name).

---

> For agent-side guidance on choosing engines and sequencing calls, see [`06-agent-usage.md`](06-agent-usage.md).
