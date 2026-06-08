# Recipe: web research

**Goal:** answer a question by searching the web, collecting the top results across one or more engines, and producing a cited summary.

- **Engine(s):** `google` (+ `google_news` for recency)
- **Main block:** `organic_results`, `news_results`

---

## Steps

1. Rewrite the user question into a focused search query.
2. Query SerpApi (`google`, optionally `google_news`).
3. Collect `title`, `link`, `snippet` from the top results.
4. De-duplicate by domain/URL.
5. Format numbered sources for citation.

---

## Full Python

```python
import os
import requests
from urllib.parse import urlparse

SERPAPI_URL = "https://serpapi.com/search.json"


def search(engine, query, num=6):
    data = requests.get(SERPAPI_URL, params={
        "engine": engine, "q": query, "num": num,
        "hl": "en", "gl": "us", "api_key": os.environ["SERPAPI_API_KEY"],
    }, timeout=30).json()
    if "error" in data:
        raise RuntimeError(data["error"])
    return data.get("organic_results") or data.get("news_results") or []


def web_research(question, include_news=True):
    rows = search("google", question, num=6)
    if include_news:
        rows += search("google_news", question, num=4)

    seen, sources = set(), []
    for r in rows:
        url = r.get("link")
        if not url:
            continue
        domain = urlparse(url).netloc
        if domain in seen:
            continue
        seen.add(domain)
        sources.append({
            "title": r.get("title"),
            "url": url,
            "snippet": r.get("snippet", ""),
        })

    return sources[:8]


if __name__ == "__main__":
    for i, s in enumerate(web_research("how does retrieval augmented generation work"), 1):
        print(f"[{i}] {s['title']}\n    {s['url']}\n    {s['snippet']}\n")
```

---

## Output

```
[1] Retrieval-Augmented Generation explained
    https://example.com/rag
    RAG combines a retriever with a generator to ground answers ...

[2] What is RAG? A practical guide
    https://blog.example.org/what-is-rag
    Instead of relying only on model weights, RAG fetches ...
```

Feed `sources` to an LLM with an instruction to answer using only these and cite `[n]`.

---

## Edge cases

| Case | Handling |
|------|----------|
| `organic_results` missing | Fall back to `news_results`; return empty list cleanly. |
| Duplicate domains | De-dupe by `netloc` (done above). |
| Non-English content | Set `hl`/`gl`; add `lr=lang_en` for Google if needed. |
| Empty results | Broaden the query or try `bing`/`duckduckgo`. |

## Cost notes

- 1 Google call + 1 News call = up to 2 searches per question.
- Cache by normalized query (see [caching](../05-production-patterns/01-caching-cost-and-limits.md)) to make repeated questions free.
