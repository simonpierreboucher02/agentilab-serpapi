# Troubleshooting

Symptom → likely cause → fix.

---

## Authentication

| Symptom | Cause | Fix |
|---------|-------|-----|
| `401 {"error":"Invalid API key..."}` | Missing/wrong/revoked key | Verify `SERPAPI_API_KEY`; copy from the [dashboard](https://serpapi.com/dashboard). |
| Works locally, fails in prod | Env var not set in prod | Set the secret in your platform's env/secret manager. |
| Key visible in browser network tab | Calling SerpApi from the frontend | Move calls to a backend proxy. |

## Empty / unexpected results

| Symptom | Cause | Fix |
|---------|-------|-----|
| `organic_results` missing | Wrong engine block | News→`news_results`, images→`images_results`, maps→`local_results`. |
| `KeyError: 'knowledge_graph'` | Block only appears when shown | Use `.get()` / optional chaining. |
| Zero results | Query mismatch / wrong query param | YouTube=`search_query`, Walmart=`query`, eBay=`_nkw`. |
| Wrong country/language | No locale set | Set `gl`, `hl`, and `location`. |
| Different results each call | Personalization / cache vs live | Set `location`/`device`; use `no_cache=true` for consistency tests. |

## Locations

| Symptom | Cause | Fix |
|---------|-------|-----|
| `location` ignored | Free-text not recognized | Use a `canonical_name` from `/locations.json`. |
| Maps results off-target | Bad `ll` | Use `@lat,long,zoomz`; adjust zoom. |

## Rate / quota

| Symptom | Cause | Fix |
|---------|-------|-----|
| `429 Too Many Requests` | Hourly rate limit / quota exhausted | Back off and retry; check `/account.json`; upgrade plan. |
| Searches suddenly failing | Monthly quota spent | Check `total_searches_left`; wait for reset or add credits. |
| Burning quota fast | `no_cache=true` everywhere / no caching | Cache by engine+params; drop `no_cache` where freshness isn't critical. |

## Async

| Symptom | Cause | Fix |
|---------|-------|-----|
| Response has no results, `status: Processing` | Async job still running | Poll `/searches/{id}.json` until `Success`. |
| Archive 404 | Wrong/expired `id` | Use the `search_metadata.id` from the submit response. |

## Network / parsing

| Symptom | Cause | Fix |
|---------|-------|-----|
| Timeouts | Slow scrape / no timeout set | Set a 30s timeout; retry `5xx`/timeout with backoff. |
| `json.decode` errors | HTML output / proxy error page | Use `/search.json` (not `output=html`); inspect raw body. |
| Intermittent `5xx` | Transient upstream issue | Exponential backoff, then retry. |

---

## Quick diagnostic snippet

```python
import os, requests
r = requests.get("https://serpapi.com/search.json", params={
    "engine": "google", "q": "test", "api_key": os.environ["SERPAPI_API_KEY"],
}, timeout=30)
print("HTTP", r.status_code)
d = r.json()
print("error:", d.get("error"))
print("status:", d.get("search_metadata", {}).get("status"))
print("organic:", len(d.get("organic_results", [])))
```

## See also

- [Errors and rate limits](../02-api-reference/05-errors-and-rate-limits.md)
- [FAQ](./02-faq.md)
