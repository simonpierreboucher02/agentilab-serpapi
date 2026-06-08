# Recipe: local business scrape

**Goal:** collect businesses for a category in a geographic area from Google Maps — names, ratings, addresses, phone, and coordinates.

- **Engine:** `google_maps`
- **Main block:** `local_results`

---

## Steps

1. Choose a map center as `ll` (`@lat,long,zoomz`).
2. Query `google_maps` with the category in `q`.
3. Page through results with `start`.
4. Extract the fields you need.

---

## Full Python

```python
import os
import csv
import requests

SERPAPI_URL = "https://serpapi.com/search.json"


def maps_search(query, ll, start=0):
    data = requests.get(SERPAPI_URL, params={
        "engine": "google_maps", "q": query,
        "ll": ll, "type": "search", "hl": "en", "start": start,
        "api_key": os.environ["SERPAPI_API_KEY"],
    }, timeout=30).json()
    if "error" in data:
        raise RuntimeError(data["error"])
    return data.get("local_results", [])


def scrape_local(query, ll, pages=3, out_csv="local.csv"):
    fields = ["title", "rating", "reviews", "type", "address", "phone", "website", "gps"]
    rows = []
    for p in range(pages):
        results = maps_search(query, ll, start=p * 20)
        if not results:
            break
        for r in results:
            gps = r.get("gps_coordinates", {}) or {}
            rows.append({
                "title": r.get("title"),
                "rating": r.get("rating"),
                "reviews": r.get("reviews"),
                "type": r.get("type"),
                "address": r.get("address"),
                "phone": r.get("phone"),
                "website": r.get("website"),
                "gps": f"{gps.get('latitude')},{gps.get('longitude')}",
            })

    with open(out_csv, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    return rows


if __name__ == "__main__":
    data = scrape_local("dentist", ll="@30.2672,-97.7431,13z", pages=2)
    print(f"Collected {len(data)} businesses")
    for b in data[:3]:
        print(b["title"], "-", b["rating"], "stars,", b["reviews"], "reviews")
```

---

## Output (`local.csv`)

```
title,rating,reviews,type,address,phone,website,gps
Downtown Dental,4.8,312,Dentist,"123 Main St, Austin, TX",(512) 555-0100,https://example.com,30.2675,-97.7409
Smile Studio,4.6,189,Dentist,"456 2nd St, Austin, TX",(512) 555-0144,https://smilestudio.example,30.2660,-97.7445
```

To pull reviews for a specific place, use its `place_id` with `engine=google_maps_reviews`.

---

## Edge cases

| Case | Handling |
|------|----------|
| Missing `phone`/`website` | Use `.get()`; many listings omit fields. |
| `gps_coordinates` absent | Guard with `or {}` (done above). |
| Pagination ends early | Break when `local_results` is empty. |
| Wrong area returned | Tune `ll` center and zoom level. |

## Cost notes

- 1 search per page. `pages=3` ≈ 3 searches per area/category.
- Multiplying categories × neighborhoods adds up — budget against `account.json`. See [caching, cost & limits](../05-production-patterns/01-caching-cost-and-limits.md).

> Verification needed: confirm `google_maps` pagination and field names at <https://serpapi.com/google-maps-api>.
