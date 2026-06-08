# Python examples

## Install

```bash
pip install serpapi          # official SDK (recommended)
# legacy package name (older code): pip install google-search-results
```

> The current official package is `serpapi`. The older `google-search-results` package exposes `GoogleSearch` and still works. Examples for both are below.

---

## Official `serpapi` SDK

```python
import os
import serpapi

client = serpapi.Client(api_key=os.environ["SERPAPI_API_KEY"])

results = client.search(
    engine="google",
    q="vector databases",
    location="Austin, Texas, United States",
    gl="us",
    hl="en",
    num=10,
)

for r in results.get("organic_results", []):
    print(r["position"], r["title"])
    print("   ", r["link"])
```

### Module-level helper

```python
import os, serpapi

os.environ.setdefault("SERPAPI_API_KEY", "YOUR_API_KEY")  # prefer real env var
data = serpapi.search(engine="google", q="vector databases",
                      api_key=os.environ["SERPAPI_API_KEY"])
```

---

## Legacy `google-search-results` SDK

```python
import os
from serpapi import GoogleSearch

search = GoogleSearch({
    "engine": "google",
    "q": "vector databases",
    "api_key": os.environ["SERPAPI_API_KEY"],
})
results = search.get_dict()
for r in results.get("organic_results", []):
    print(r["title"], r["link"])
```

---

## Raw `requests` with retry, backoff, timeout

For full control (and no SDK dependency), call the HTTP API directly.

```python
import os
import time
import requests

SERPAPI_URL = "https://serpapi.com/search.json"


class SerpApiError(RuntimeError):
    pass


def serpapi_search(
    *,
    engine: str = "google",
    timeout: float = 30.0,
    retries: int = 3,
    backoff: float = 1.5,
    **params,
) -> dict:
    """Call SerpApi with retries on 429/5xx and proper error checks."""
    api_key = os.environ.get("SERPAPI_API_KEY")
    if not api_key:
        raise SerpApiError("SERPAPI_API_KEY is not set")

    query = {"engine": engine, "api_key": api_key, **params}

    last_exc = None
    for attempt in range(retries):
        try:
            resp = requests.get(SERPAPI_URL, params=query, timeout=timeout)
        except requests.RequestException as exc:
            last_exc = exc
            time.sleep(backoff ** attempt)
            continue

        if resp.status_code in (429,) or resp.status_code >= 500:
            time.sleep(backoff ** attempt)
            continue

        if resp.status_code == 401:
            raise SerpApiError("Invalid API key (401)")

        data = resp.json()
        if "error" in data:
            raise SerpApiError(data["error"])
        if data.get("search_metadata", {}).get("status") == "Error":
            raise SerpApiError("Search status: Error")
        return data

    raise SerpApiError(f"Exhausted retries: {last_exc}")


if __name__ == "__main__":
    data = serpapi_search(engine="google", q="python typing", gl="us", hl="en")
    for r in data.get("organic_results", []):
        print(r["position"], r["title"], r["link"])
```

---

## Pagination

```python
def fetch_pages(q, pages=3, per_page=10):
    out = []
    for i in range(pages):
        data = serpapi_search(engine="google", q=q, num=per_page, start=i * per_page)
        rows = data.get("organic_results", [])
        if not rows:
            break
        out.extend(rows)
    return out
```

---

## Async + archive polling

```python
import time

def async_search(q):
    submitted = serpapi_search(engine="google", q=q, **{"async": "true"})
    search_id = submitted["search_metadata"]["id"]
    while True:
        result = serpapi_search_archive(search_id)
        status = result["search_metadata"]["status"]
        if status == "Success":
            return result
        if status == "Error":
            raise SerpApiError("async search failed")
        time.sleep(1)


def serpapi_search_archive(search_id, timeout=30.0):
    api_key = os.environ["SERPAPI_API_KEY"]
    url = f"https://serpapi.com/searches/{search_id}.json"
    return requests.get(url, params={"api_key": api_key}, timeout=timeout).json()
```

---

## Formatting results for an LLM

```python
def to_context(data, limit=5):
    lines = []
    for r in data.get("organic_results", [])[:limit]:
        lines.append(f"- {r['title']} ({r['link']})\n  {r.get('snippet','')}")
    return "\n".join(lines)
```

## See also

- [JavaScript / TypeScript examples](./03-javascript-typescript.md)
- [LLM search tool](../04-agent-integrations/01-llm-search-tool.md)
