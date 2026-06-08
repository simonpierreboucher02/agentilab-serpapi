# Example — Research Agent (end-to-end)

A complete, realistic flow showing how an agent answers a localized research question using the SerpApi MCP server: resolve location → check budget → search → follow links → synthesize a cited answer.

**User question:** *"What are the top-rated independent bookstores in Portland, and what makes them notable?"*

---

## Flow

```mermaid
flowchart TD
  A[User asks about bookstores in Portland] --> B[serpapi_locations: q=Portland]
  B --> C[serpapi_account: check budget]
  C --> D[serpapi_google: q=best independent bookstores, location=Portland]
  D --> E{Useful results?}
  E -->|No / empty| F[Refine query or switch engine]
  F --> D
  E -->|Yes| G[Follow top links / fetch pages]
  G --> H[Optional: serpapi_google_maps for ratings]
  H --> I[Synthesize cited answer with as-of date]
```

---

## Tool-call sequence

### Step 1 — Resolve the location

```json
{ "name": "serpapi_locations", "arguments": { "q": "Portland", "limit": 3 } }
```

Response (abridged):

```json
[
  { "name": "Portland, Oregon", "canonical_name": "Portland,Oregon,United States", "country_code": "US", "target_type": "City" },
  { "name": "Portland, Maine", "canonical_name": "Portland,Maine,United States", "country_code": "US", "target_type": "City" }
]
```

The agent picks **Portland, Oregon** (the larger, default referent) and would confirm with the user if ambiguity mattered.

### Step 2 — Check the search budget

```json
{ "name": "serpapi_account", "arguments": {} }
```

Response:

```json
{ "account_status": "Active", "plan_name": "Production Plan", "searches_per_month": 15000, "total_searches_left": 14848, "this_month_usage": 152 }
```

Budget is healthy; proceed.

### Step 3 — Web search

```json
{
  "name": "serpapi_google",
  "arguments": {
    "q": "best independent bookstores",
    "location": "Portland,Oregon,United States",
    "gl": "us",
    "hl": "en",
    "num": 5
  }
}
```

Response (abridged):

```json
{
  "search_metadata": { "status": "Success", "created_at": "2026-05-31 12:20:00 UTC" },
  "organic_results": [
    { "position": 1, "title": "Powell's City of Books", "link": "https://www.powells.com/", "snippet": "One of the largest independent bookstores in the world ..." },
    { "position": 2, "title": "10 Best Indie Bookstores in Portland", "link": "https://travelguide.example.com/portland-bookstores", "snippet": "Annie Bloom's, Broadway Books, and ..." }
  ]
}
```

### Step 4 — (Optional) ratings via Maps

```json
{ "name": "serpapi_google_maps", "arguments": { "q": "independent bookstores Portland Oregon" } }
```

Response (abridged):

```json
{ "local_results": [ { "title": "Powell's City of Books", "rating": 4.8, "reviews": 23000, "address": "1005 W Burnside St, Portland, OR" } ] }
```

### Step 5 — Follow links

The agent fetches the top `link`s (e.g. with a separate page fetcher) to confirm details like opening hours, specialties, and what makes each store notable — rather than relying on snippets alone.

---

## Synthesized answer (with citations)

> **Top independent bookstores in Portland, Oregon** (as of 2026-05-31):
>
> - **Powell's City of Books** — one of the world's largest independent bookstores, occupying a full city block; rated ~4.8 with 23k+ reviews. [1][3]
> - **Annie Bloom's Books** and **Broadway Books** — neighborhood favorites noted for curated selections and community events. [2]
>
> **Sources:**
> [1] Powell's City of Books — https://www.powells.com/
> [2] 10 Best Indie Bookstores in Portland — https://travelguide.example.com/portland-bookstores
> [3] Google Maps local result (rating/reviews) — retrieved via SerpApi on 2026-05-31

---

## What this example demonstrates

- **Localization** via `serpapi_locations` before searching.
- **Budget discipline** via `serpapi_account`.
- **Engine choice**: `serpapi_google` for discovery, `serpapi_google_maps` for ratings.
- **Citations** with `link`s and an explicit as-of date.
- **Link-following** before asserting specifics.
- **Cost control**: four searches total, each purposeful — no redundant queries.
