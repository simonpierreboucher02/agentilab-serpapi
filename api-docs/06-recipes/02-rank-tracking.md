# Recipe: rank tracking

**Goal:** find where a target domain ranks for a keyword on Google, by location and device, and store it over time.

- **Engine:** `google`
- **Main block:** `organic_results[].position`, `organic_results[].link`
- **Important:** use `no_cache=true` so you measure the live SERP.

---

## Steps

1. Resolve the location with `/locations.json`.
2. Query `google` with `location`, `device`, `gl`, `hl`, and `no_cache=true`.
3. Scan `organic_results` for the target domain.
4. Record the position (or `None` if not in the fetched range).

---

## Full Python

```python
import os
import csv
import datetime
import requests
from urllib.parse import urlparse

SERPAPI_URL = "https://serpapi.com/search.json"


def resolve_location(q):
    rows = requests.get("https://serpapi.com/locations.json",
                        params={"q": q, "limit": 1}, timeout=30).json()
    return rows[0]["canonical_name"] if rows else q


def find_rank(keyword, target_domain, location, device="desktop", depth=30):
    position = None
    for start in range(0, depth, 10):
        data = requests.get(SERPAPI_URL, params={
            "engine": "google", "q": keyword,
            "location": location, "device": device,
            "gl": "us", "hl": "en", "num": 10, "start": start,
            "no_cache": "true",
            "api_key": os.environ["SERPAPI_API_KEY"],
        }, timeout=30).json()
        if "error" in data:
            raise RuntimeError(data["error"])
        for r in data.get("organic_results", []):
            if target_domain in urlparse(r.get("link", "")).netloc:
                return r["position"], r["link"]
    return position, None


def track(keywords, target_domain, location_query, out_csv="ranks.csv"):
    location = resolve_location(location_query)
    today = datetime.date.today().isoformat()
    with open(out_csv, "a", newline="") as f:
        w = csv.writer(f)
        for kw in keywords:
            pos, link = find_rank(kw, target_domain, location)
            w.writerow([today, location, kw, pos if pos else "not_found", link or ""])
            print(today, kw, "->", pos if pos else "not in top 30")


if __name__ == "__main__":
    track(
        keywords=["best crm software", "crm for small business"],
        target_domain="example.com",
        location_query="New York",
    )
```

---

## Output (`ranks.csv`)

```
2026-05-31,"New York,New York,United States",best crm software,7,https://example.com/crm
2026-05-31,"New York,New York,United States",crm for small business,not_found,
```

Run it on a daily schedule (cron) to build a time series.

---

## Edge cases

| Case | Handling |
|------|----------|
| Domain not in top N | Return `not_found`; increase `depth` if needed. |
| Localization matters | Always set `location`, `gl`, `hl`, `device`. |
| Subdomains / paths | Match on `netloc` substring; tighten if needed. |
| SERP volatility | Track over several days; don't act on one sample. |

## Cost notes

- Each keyword costs `depth/10` searches (e.g. 3 for top-30) **because `no_cache=true` bills every page**.
- Keywords × locations × devices × days multiplies fast — budget against `account.json`. See [caching, cost & limits](../05-production-patterns/01-caching-cost-and-limits.md).
