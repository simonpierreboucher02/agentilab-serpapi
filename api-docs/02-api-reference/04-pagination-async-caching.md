# Pagination, async mode & caching

---

## Pagination

Most engines paginate with `start` (offset) and `num` (page size). Many responses also include a `serpapi_pagination` block with ready-made URLs.

| Param  | Meaning |
|--------|---------|
| `num`  | Results per page (engine-dependent). |
| `start`| Offset: `0` = page 1, `10` = page 2 (when `num=10`), etc. |

```bash
# page 2 of Google results
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=open source databases" \
  --data-urlencode "start=10" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

### `serpapi_pagination`

```json
{
  "serpapi_pagination": {
    "current": 1,
    "next": "https://serpapi.com/search.json?...&start=10",
    "next_link": "https://serpapi.com/search.json?...&start=10",
    "other_pages": { "2": "https://serpapi.com/search.json?...&start=10" }
  }
}
```

### Python pagination loop

```python
import os, serpapi
client = serpapi.Client(api_key=os.environ["SERPAPI_API_KEY"])

all_results, start = [], 0
while start < 30:  # first 3 pages
    page = client.search(engine="google", q="open source databases", num=10, start=start)
    rows = page.get("organic_results", [])
    if not rows:
        break
    all_results.extend(rows)
    if "next" not in page.get("serpapi_pagination", {}):
        break
    start += 10
print(len(all_results))
```

> Different engines paginate differently. Some use tokens like `next_page_token` (e.g. `google_jobs`) instead of `start`. Check [engines](./02-engines.md).

---

## Async mode

Add `async=true` to return immediately without waiting for the scrape. SerpApi queues the job; you retrieve it later from the **search archive**. This is ideal for high-throughput batch jobs because you aren't blocking on each request.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as SerpApi
    C->>S: GET /search.json?...&async=true
    S-->>C: { search_metadata: { id, status: "Processing" } }
    Note over S: scrape runs in background
    loop poll until done
        C->>S: GET /searches/{id}.json
        S-->>C: { search_metadata: { status: "Processing" } }
    end
    C->>S: GET /searches/{id}.json
    S-->>C: { search_metadata: { status: "Success" }, organic_results: [...] }
```

### Submit

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=quarterly results" \
  --data-urlencode "async=true" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
# -> {"search_metadata":{"id":"<ID>","status":"Processing", ...}}
```

### Retrieve from the archive

```bash
curl "https://serpapi.com/searches/<ID>.json?api_key=$SERPAPI_API_KEY"
# alias:
curl "https://serpapi.com/search-archive/<ID>.json?api_key=$SERPAPI_API_KEY"
```

### Python async + poll

```python
import os, time, serpapi
client = serpapi.Client(api_key=os.environ["SERPAPI_API_KEY"])

submitted = client.search(engine="google", q="quarterly results", **{"async": True})
search_id = submitted["search_metadata"]["id"]

while True:
    result = client.search_archive(search_id)
    status = result["search_metadata"]["status"]
    if status == "Success":
        break
    if status == "Error":
        raise RuntimeError("search failed")
    time.sleep(1)

print(len(result.get("organic_results", [])))
```

> Verification needed: confirm async polling semantics and archive retention at <https://serpapi.com/async-search-api> and <https://serpapi.com/search-archive-api>.

---

## Caching

SerpApi caches results. Identical requests within the cache window may return a cached copy.

| Param            | Effect |
|------------------|--------|
| (default)        | Cached results may be served; cached hits generally do **not** count against your monthly searches. |
| `no_cache=true`  | Forces a fresh scrape. Bypasses cache and **counts as a search**. |

```bash
# force fresh data (e.g. for rank tracking)
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=stock market today" \
  --data-urlencode "no_cache=true" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

### When to use `no_cache`

| Use cached (default)              | Use `no_cache=true`                  |
|-----------------------------------|--------------------------------------|
| General research, RAG context     | Rank tracking (need exact freshness) |
| Repeated identical lookups        | Time-sensitive prices/news           |
| Cost-sensitive workloads          | Auditing / measurement               |

> Verification needed: confirm exact cache duration and billing rules at <https://serpapi.com/search-api> and <https://serpapi.com/pricing>.

## See also

- [Caching, cost & limits](../05-production-patterns/01-caching-cost-and-limits.md)
- [Errors and rate limits](./05-errors-and-rate-limits.md)
