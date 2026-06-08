# Account and Locations endpoints

Besides `/search.json`, SerpApi provides utility endpoints for checking your account and resolving locations.

---

## `GET /account.json`

Returns your plan and usage. **Does not consume a search.**

```bash
curl "https://serpapi.com/account.json?api_key=$SERPAPI_API_KEY"
```

### Response fields

| Field                        | Type   | Meaning |
|------------------------------|--------|---------|
| `account_id`                 | string | Your account identifier |
| `account_email`              | string | Account email |
| `account_status`             | string | e.g. `"Active"` |
| `plan_id` / `plan_name`      | string | Current plan |
| `searches_per_month`         | int    | Monthly search allowance |
| `this_month_usage`           | int    | Searches used this cycle |
| `plan_searches_left`         | int    | Remaining on plan this cycle |
| `extra_credits`              | int    | Extra/overage credits |
| `total_searches_left`        | int    | Total remaining incl. extras |
| `last_hour_searches`         | int    | Searches in the last hour |
| `account_rate_limit_per_hour`| int    | Hourly rate limit |

```json
{
  "account_status": "Active",
  "plan_name": "Developer",
  "searches_per_month": 5000,
  "plan_searches_left": 4831,
  "total_searches_left": 4831,
  "this_month_usage": 169
}
```

> Verification needed: confirm the full field set at <https://serpapi.com/account-api>.

---

## `GET /locations.json`

Resolves SerpApi location names you can pass to `location=`. **No API key required.**

| Param   | Type   | Description |
|---------|--------|-------------|
| `q`     | string | Search text, e.g. `austin` |
| `limit` | int    | Max results to return |

```bash
curl -G "https://serpapi.com/locations.json" \
  --data-urlencode "q=austin" \
  --data-urlencode "limit=3"
```

### Response (array)

```json
[
  {
    "id": "585069bdee19ad271e9bc072",
    "google_id": 200635,
    "name": "Austin, TX",
    "canonical_name": "Austin,Texas,United States",
    "country_code": "US",
    "target_type": "DMA Region",
    "reach": 5560000,
    "gps": [-97.7430608, 30.267153]
  }
]
```

| Field           | Meaning |
|-----------------|---------|
| `id`            | SerpApi internal location id |
| `google_id`     | Google's geo target id |
| `name`          | Human-readable name |
| `canonical_name`| The value to pass to `location=` |
| `country_code`  | ISO country code |
| `target_type`   | Geo granularity (City, State, DMA Region, ...) |
| `reach`         | Estimated audience reach |
| `gps`           | `[longitude, latitude]` |

### Use the result in a search

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=plumber" \
  --data-urlencode "location=Austin,Texas,United States" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## Python helper

```python
import os, requests

def resolve_location(q, limit=1):
    rows = requests.get("https://serpapi.com/locations.json",
                        params={"q": q, "limit": limit}, timeout=30).json()
    return rows[0]["canonical_name"] if rows else None

def account():
    return requests.get("https://serpapi.com/account.json",
                        params={"api_key": os.environ["SERPAPI_API_KEY"]},
                        timeout=30).json()

print(resolve_location("austin"))        # Austin,Texas,United States
print(account()["total_searches_left"])
```

## See also

- [Search endpoint](./01-search-endpoint.md)
- [Caching, cost & limits](../05-production-patterns/01-caching-cost-and-limits.md)
