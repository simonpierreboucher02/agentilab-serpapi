# Caching, cost & limits

SerpApi bills by **searches per month**. The biggest production levers are caching, judicious `no_cache`, async batching, and active monitoring.

---

## Budgeting your searches

| Quantity              | Source                         |
|-----------------------|--------------------------------|
| Monthly allowance     | `account.json.searches_per_month` |
| Used this cycle       | `account.json.this_month_usage`   |
| Remaining             | `account.json.total_searches_left`|

Estimate before you build:

```
monthly_searches ≈ users × queries_per_user_per_day × 30 × (1 - cache_hit_rate)
```

A 70% cache hit rate cuts billable searches by 70%.

---

## Cache by engine + normalized params

Identical requests should reuse a stored result. Build a cache key from the **engine plus the normalized parameters** that affect the result.

```python
import hashlib, json

CACHE_RELEVANT = ("engine", "q", "query", "search_query", "_nkw",
                  "location", "google_domain", "gl", "hl", "num", "start", "device")

def cache_key(params: dict) -> str:
    norm = {k: str(params[k]).strip().lower()
            for k in CACHE_RELEVANT if k in params and params[k] is not None}
    blob = json.dumps(norm, sort_keys=True)
    return "serpapi:" + hashlib.sha256(blob.encode()).hexdigest()
```

| Tip | Why |
|-----|-----|
| Exclude `api_key` from the key | Same query, same result regardless of key |
| Normalize case / whitespace | `Coffee` and `coffee ` share a cache entry |
| Set a TTL per use case | News needs minutes; reference data can be hours/days |
| Use Redis in multi-instance deployments | In-memory caches don't share across pods |

### Example TTLs

| Use case          | Suggested TTL |
|-------------------|---------------|
| News monitoring   | 5-15 min      |
| Web research/RAG  | 1-24 h        |
| Rank tracking     | none (`no_cache=true`) |
| Shopping prices   | 15-60 min     |

---

## `no_cache` tradeoff

SerpApi's own cache may serve a recent identical request, and cached hits generally don't consume quota. Setting `no_cache=true` forces a fresh scrape **and counts as a search**.

| Choose default (cached) | Choose `no_cache=true` |
|-------------------------|------------------------|
| Lower cost              | Maximum freshness      |
| Faster (no scrape)      | Exact, current SERP    |
| Research, RAG           | Rank tracking, audits  |

> Verification needed: confirm cache window and billing of cached hits at <https://serpapi.com/search-api> and <https://serpapi.com/pricing>.

---

## Async for big jobs

For large batches (thousands of keywords), use `async=true` so you submit fast and retrieve from the archive, rather than blocking on each synchronous scrape. See [pagination-async-caching](../02-api-reference/04-pagination-async-caching.md).

```python
ids = [submit_async(kw) for kw in keywords]   # fast submit
results = [poll_archive(i) for i in ids]       # retrieve when ready
```

---

## Monitor `account.json`

Track quota and alert before you run dry.

```python
import os, requests

def quota_guard(threshold=200):
    a = requests.get("https://serpapi.com/account.json",
                     params={"api_key": os.environ["SERPAPI_API_KEY"]},
                     timeout=30).json()
    left = a["total_searches_left"]
    if left < threshold:
        # emit a metric / page someone / pause non-critical jobs
        print(f"[ALERT] only {left} searches left this cycle")
    return left
```

| Practice | Benefit |
|----------|---------|
| Poll `account.json` on a schedule | Early warning before exhaustion |
| Emit `total_searches_left` as a metric | Dashboards & alerts |
| Degrade gracefully when low | Serve cache-only, pause batch jobs |

## See also

- [Pagination, async & caching](../02-api-reference/04-pagination-async-caching.md)
- [Errors and rate limits](../02-api-reference/05-errors-and-rate-limits.md)
