# Your first request

Let's run a Google search and read the response.

---

## The request

### curl

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=coffee" \
  --data-urlencode "hl=en" \
  --data-urlencode "gl=us" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

### Python

```python
import os, serpapi

client = serpapi.Client(api_key=os.environ["SERPAPI_API_KEY"])
results = client.search(engine="google", q="coffee", hl="en", gl="us")

print(results["search_metadata"]["status"])      # "Success"
for r in results["organic_results"]:
    print(r["position"], r["title"])
    print("  ", r["link"])
```

### JavaScript

```javascript
import { getJson } from "serpapi";

const results = await getJson({
  engine: "google",
  q: "coffee",
  hl: "en",
  gl: "us",
  api_key: process.env.SERPAPI_API_KEY,
});

console.log(results.search_metadata.status); // "Success"
for (const r of results.organic_results) {
  console.log(r.position, r.title, r.link);
}
```

---

## Reading the response

The JSON has a few top-level sections. The two you'll use most are `search_metadata` and `organic_results`.

```json
{
  "search_metadata": {
    "id": "660f1c2a9b...",
    "status": "Success",
    "json_endpoint": "https://serpapi.com/searches/660f.../...json",
    "created_at": "2026-05-31 10:00:00 UTC",
    "processed_at": "2026-05-31 10:00:01 UTC",
    "total_time_taken": 1.23
  },
  "search_parameters": {
    "engine": "google",
    "q": "coffee",
    "hl": "en",
    "gl": "us"
  },
  "search_information": {
    "total_results": 2300000000,
    "query_displayed": "coffee"
  },
  "organic_results": [
    {
      "position": 1,
      "title": "Coffee - Wikipedia",
      "link": "https://en.wikipedia.org/wiki/Coffee",
      "displayed_link": "https://en.wikipedia.org › wiki › Coffee",
      "snippet": "Coffee is a beverage brewed from roasted coffee beans...",
      "snippet_highlighted_words": ["Coffee"],
      "source": "Wikipedia"
    }
  ]
}
```

### Key fields

| Field                              | Meaning |
|------------------------------------|---------|
| `search_metadata.id`               | Unique search ID, used to retrieve this result later from the archive |
| `search_metadata.status`           | `"Success"`, `"Processing"`, or `"Error"` |
| `search_metadata.total_time_taken` | Seconds the scrape took |
| `organic_results[].position`       | 1-based rank on the page |
| `organic_results[].title`          | Result title |
| `organic_results[].link`           | Destination URL |
| `organic_results[].snippet`        | Description text |

---

## Always check status / error first

```python
if "error" in results:
    raise RuntimeError(results["error"])
if results.get("search_metadata", {}).get("status") != "Success":
    raise RuntimeError("Search did not succeed")

organic = results.get("organic_results", [])
```

> Some result blocks (e.g. `knowledge_graph`, `related_questions`) only appear when Google shows them. Always use `.get()` / optional access.

## Next

- [Environment variables](./04-environment-variables.md)
- [Search endpoint reference](../02-api-reference/01-search-endpoint.md)
