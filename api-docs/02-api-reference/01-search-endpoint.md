# Search endpoint reference

> **The core of SerpApi.** Everything you do is a `GET` against `/search.json` with an `engine` and a query.

| Property | Value |
|----------|-------|
| Method   | `GET` |
| URL       | `https://serpapi.com/search.json` |
| Alt URL   | `https://serpapi.com/search` (use `output=json` or `output=html`) |
| Auth      | `api_key` query parameter |
| Response  | JSON |

```
GET https://serpapi.com/search.json?engine=<engine>&q=<query>&api_key=<key>
```

---

## Parameters

These are the **common** parameters supported across most engines. Each engine also has its own extra parameters (see [engines](./02-engines.md)).

| Parameter      | Required | Type    | Description |
|----------------|----------|---------|-------------|
| `engine`       | Yes      | string  | Which search source to scrape (e.g. `google`, `bing`, `google_news`). |
| `q`            | Usually  | string  | The search query. Some engines rename it: `youtube` uses `search_query`; `walmart`/`home_depot` use `query`; `google_maps` may use `ll`. |
| `api_key`      | Yes      | string  | Your SerpApi private key. |
| `location`     | No       | string  | Geographic origin of the search. Use a value returned by [`/locations.json`](./03-account-and-locations.md). |
| `google_domain`| No       | string  | Google domain to use, e.g. `google.com`, `google.co.uk` (Google engines). |
| `gl`           | No       | string  | Two-letter country code, e.g. `us`, `gb`, `fr`. |
| `hl`           | No       | string  | Two-letter UI language code, e.g. `en`, `es`, `de`. |
| `num`          | No       | int     | Number of results to return (engine-dependent). |
| `start`        | No       | int     | Result offset for pagination (e.g. `0`, `10`, `20`). |
| `device`       | No       | string  | `desktop` (default), `mobile`, or `tablet`. |
| `no_cache`     | No       | bool    | `true` forces a fresh scrape, bypassing SerpApi's cache. |
| `async`        | No       | bool    | `true` returns immediately; poll the archive for the result. |
| `output`       | No       | string  | `json` (default for `/search.json`) or `html` (on `/search`). |

> Engine-specific params (e.g. `tbm`/`tbs` for `google`, `ll`/`type` for `google_maps`, `safe`, `filter`, `lr`) vary by engine. See [engines](./02-engines.md) and <https://serpapi.com/search-api>.

---

## Response schema

Top-level structure (Google engine shown; other engines swap the result block):

```jsonc
{
  "search_metadata": {
    "id": "string",                 // unique search id (use to retrieve from archive)
    "status": "Success",            // "Success" | "Processing" | "Error"
    "json_endpoint": "https://...", // archive URL for this result
    "created_at": "2026-05-31 ...", // when the request was received
    "processed_at": "2026-05-31 ...",
    "total_time_taken": 1.23        // seconds
  },
  "search_parameters": {            // echo of what you sent
    "engine": "google",
    "q": "...",
    "google_domain": "google.com",
    "gl": "us",
    "hl": "en"
  },
  "search_information": {
    "query_displayed": "...",
    "total_results": 123000000,
    "time_taken_displayed": 0.41,
    "organic_results_state": "Results for exact spelling"
  },
  "organic_results": [
    {
      "position": 1,
      "title": "...",
      "link": "https://...",
      "displayed_link": "https://... › ...",
      "snippet": "...",
      "snippet_highlighted_words": ["..."],
      "source": "...",
      "favicon": "https://..."
    }
  ],
  "knowledge_graph": { },           // present only when shown
  "related_questions": [ ],         // "People also ask"
  "related_searches": [ ],
  "pagination": { },
  "serpapi_pagination": { }
}
```

### Result blocks by engine (selection)

| Engine            | Main block        |
|-------------------|-------------------|
| `google`          | `organic_results` |
| `google_news`     | `news_results`    |
| `google_images`   | `images_results`  |
| `google_maps`     | `local_results`   |
| `google_shopping` | `shopping_results`|
| `google_jobs`     | `jobs_results`    |
| `google_videos` / `youtube` | `video_results` |

---

## Example: success

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=mechanical keyboard" \
  --data-urlencode "gl=us" --data-urlencode "hl=en" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

```json
{
  "search_metadata": { "id": "abc", "status": "Success", "total_time_taken": 1.1 },
  "search_parameters": { "engine": "google", "q": "mechanical keyboard" },
  "organic_results": [
    { "position": 1, "title": "Best mechanical keyboards 2026", "link": "https://example.com/kb" }
  ]
}
```

## Example: error

```json
{
  "error": "Invalid API key. Your API key should be here: https://serpapi.com/manage-api-key"
}
```

A failed scrape may instead set `search_metadata.status` to `"Error"`. Always check both.

---

## Code examples

### Python (SDK)

```python
import os, serpapi
client = serpapi.Client(api_key=os.environ["SERPAPI_API_KEY"])
data = client.search(engine="google", q="mechanical keyboard", gl="us", hl="en", num=20)
results = data.get("organic_results", [])
```

### Python (raw)

```python
import os, requests
data = requests.get("https://serpapi.com/search.json", params={
    "engine": "google", "q": "mechanical keyboard",
    "gl": "us", "hl": "en", "api_key": os.environ["SERPAPI_API_KEY"],
}, timeout=30).json()
if "error" in data:
    raise RuntimeError(data["error"])
```

### JavaScript (fetch)

```javascript
const url = new URL("https://serpapi.com/search.json");
Object.entries({
  engine: "google", q: "mechanical keyboard",
  gl: "us", hl: "en", api_key: process.env.SERPAPI_API_KEY,
}).forEach(([k, v]) => url.searchParams.set(k, v));
const data = await (await fetch(url)).json();
if (data.error) throw new Error(data.error);
```

---

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Using `q` for YouTube/Walmart | Use `search_query` (YouTube), `query` (Walmart/Home Depot). |
| Not URL-encoding the query | Use `--data-urlencode` / `URLSearchParams` / SDK. |
| Assuming `knowledge_graph` always exists | Use optional access; it appears only when shown. |
| Reading results without checking `error`/`status` | Always validate first. |
| Passing a free-text `location` Google never heard of | Use a value from `/locations.json`. |
| Exposing `api_key` in the browser | Proxy through your backend. |

## Best practices

- Set `gl`, `hl`, and `location` for reproducible, localized results.
- Cache by `engine` + normalized params to save quota (see [caching](./04-pagination-async-caching.md)).
- Use `async=true` for large batch jobs.
- Always set a request timeout and retry on transient errors.
- Monitor quota with [`/account.json`](./03-account-and-locations.md).

## See also

- [Engines](./02-engines.md)
- [Pagination, async, caching](./04-pagination-async-caching.md)
- [Errors and rate limits](./05-errors-and-rate-limits.md)

> Verification needed: confirm the complete parameter list per engine at <https://serpapi.com/search-api>.
