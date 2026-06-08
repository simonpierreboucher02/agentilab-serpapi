# Example — Generic Engine (`serpapi_search`)

`serpapi_search` reaches any of SerpApi's 45+ engines that lack a dedicated wrapper. You pass `engine` plus a `params` object. Two worked examples follow: **Google Jobs** and **Google Trends**.

---

## Example 1 — Google Jobs (`engine=google_jobs`)

### Tool call

```json
{
  "name": "serpapi_search",
  "arguments": {
    "engine": "google_jobs",
    "params": {
      "q": "machine learning engineer",
      "location": "Seattle, Washington"
    }
  }
}
```

### Example output (abridged)

```json
{
  "search_metadata": { "id": "j0b1", "status": "Success", "created_at": "2026-05-31 12:05:00 UTC" },
  "search_parameters": { "engine": "google_jobs", "q": "machine learning engineer", "location": "Seattle, Washington" },
  "jobs_results": [
    {
      "title": "Machine Learning Engineer",
      "company_name": "Northwind AI",
      "location": "Seattle, WA",
      "via": "via LinkedIn",
      "detected_extensions": { "posted_at": "3 days ago", "schedule_type": "Full-time" },
      "description": "Build and deploy ML models for production ..."
    },
    {
      "title": "ML Engineer, Recommendations",
      "company_name": "Cascade Retail",
      "location": "Seattle, WA",
      "via": "via Indeed",
      "detected_extensions": { "posted_at": "1 day ago", "schedule_type": "Full-time" }
    }
  ]
}
```

The result block is `jobs_results` (not `organic_results`). Cite the employer and the `via` source, and note the search date.

---

## Example 2 — Google Trends (`engine=google_trends`)

### Tool call

```json
{
  "name": "serpapi_search",
  "arguments": {
    "engine": "google_trends",
    "params": {
      "q": "generative ai",
      "data_type": "TIMESERIES",
      "geo": "US",
      "date": "today 12-m"
    }
  }
}
```

### Example output (abridged)

```json
{
  "search_metadata": { "id": "tr3nd", "status": "Success", "created_at": "2026-05-31 12:08:00 UTC" },
  "search_parameters": { "engine": "google_trends", "q": "generative ai", "data_type": "TIMESERIES", "geo": "US" },
  "interest_over_time": {
    "timeline_data": [
      { "date": "Jun 1 - 7, 2025", "values": [ { "query": "generative ai", "value": "62", "extracted_value": 62 } ] },
      { "date": "Jun 8 - 14, 2025", "values": [ { "query": "generative ai", "value": "68", "extracted_value": 68 } ] }
    ]
  }
}
```

The result block is `interest_over_time`. Values are relative search interest (0–100), not absolute counts — describe them as such.

---

## Notes on the generic tool

- **Different engines use different result block names** (`jobs_results`, `interest_over_time`, `organic_results`, ...). Read the block that matches the engine.
- **Parameter names are engine-specific.** Google Trends uses `data_type`, `geo`, `date`; Google Jobs uses `q`, `location`. Check the engine's parameters.
- **Never put `api_key` in `params`** — the server injects it.

> Verification needed: confirm per-engine parameter and field names with https://serpapi.com/search-api

### Other engines reachable via `serpapi_search`

`bing`, `duckduckgo`, `yahoo`, `baidu`, `yandex`, `walmart`, `amazon`, `ebay`, `home_depot`, `google_jobs`, `google_trends`, `google_local`, `google_finance`, `google_flights`, `google_events`, and more — pass the engine id and that engine's parameters.
