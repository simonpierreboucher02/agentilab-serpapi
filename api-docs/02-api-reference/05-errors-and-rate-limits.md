# Errors and rate limits

---

## Error shapes

SerpApi signals failures in two ways. **Always check both.**

### 1. Top-level `error` field

```json
{
  "error": "Invalid API key. Your API key should be here: https://serpapi.com/manage-api-key"
}
```

### 2. `search_metadata.status`

A request can return HTTP 200 but still have failed at the scraping stage:

```json
{
  "search_metadata": { "id": "...", "status": "Error" },
  "error": "Google hasn't returned any results for this query."
}
```

| `search_metadata.status` | Meaning |
|--------------------------|---------|
| `"Success"`              | Result is ready and parsed |
| `"Processing"`           | Async job still running; poll the archive |
| `"Error"`               | The search failed; see `error` |

---

## HTTP status codes

| Status | Meaning | Typical cause | Action |
|--------|---------|---------------|--------|
| `200`  | OK (may still contain `error`) | Normal, or a soft failure | Check `error` / `status` |
| `401`  | Unauthorized | Missing/invalid `api_key` | Fix the key |
| `429`  | Too Many Requests | Hourly rate limit / no searches left | Back off, retry later, upgrade |
| `5xx`  | Server error | Transient SerpApi issue | Retry with backoff |

> Verification needed: confirm the complete status-code list at <https://serpapi.com/search-api>.

### 401 example

```json
{ "error": "Invalid API key. Your API key should be here: https://serpapi.com/manage-api-key" }
```

---

## Plan limits

- Your plan caps **searches per month** (`searches_per_month`).
- There is also an **hourly rate limit** (`account_rate_limit_per_hour`).
- When you exhaust the monthly quota, searches fail until the cycle resets or you add credits.

Monitor proactively with [`/account.json`](./03-account-and-locations.md):

```python
import os, requests

acct = requests.get("https://serpapi.com/account.json",
                    params={"api_key": os.environ["SERPAPI_API_KEY"]},
                    timeout=30).json()

if acct["total_searches_left"] < 100:
    print("WARNING: low on searches:", acct["total_searches_left"])
```

---

## Robust error handling (Python)

```python
import os, time, requests

def serpapi_search(params, retries=3):
    params = {**params, "api_key": os.environ["SERPAPI_API_KEY"]}
    for attempt in range(retries):
        resp = requests.get("https://serpapi.com/search.json", params=params, timeout=30)
        if resp.status_code == 429 or resp.status_code >= 500:
            time.sleep(2 ** attempt)        # exponential backoff
            continue
        data = resp.json()
        if "error" in data:
            raise RuntimeError(f"SerpApi error: {data['error']}")
        if data.get("search_metadata", {}).get("status") == "Error":
            raise RuntimeError("SerpApi search status: Error")
        return data
    raise RuntimeError("SerpApi: exhausted retries")
```

---

## Best practices

| Practice | Why |
|----------|-----|
| Check `error` and `status` on every response | 200 does not guarantee success |
| Exponential backoff on `429`/`5xx` | Respect limits, ride out transients |
| Watch `total_searches_left` | Avoid surprise quota exhaustion |
| Cache identical queries | Stay under limits and save money |
| Use `async=true` for batches | Avoid hammering the sync path |

## See also

- [Caching, cost & limits](../05-production-patterns/01-caching-cost-and-limits.md)
- [Account and locations](./03-account-and-locations.md)
