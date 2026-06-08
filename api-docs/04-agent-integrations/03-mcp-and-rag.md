# MCP & RAG with SerpApi

Two complementary ways to plug SerpApi into agentic systems:

1. **MCP** — expose SerpApi as tools to any MCP-compatible client (Claude Desktop, IDEs, agents).
2. **RAG** — use SERP results as retrieved context, injected into prompts with citations and freshness.

---

## SerpApi as an MCP server

The Model Context Protocol (MCP) lets an LLM client discover and call tools from a server. A SerpApi MCP server exposes search engines as MCP tools.

```mermaid
flowchart LR
    A[LLM client / agent] -->|MCP: list tools| M[SerpApi MCP server]
    A -->|MCP: call search| M
    M -->|GET /search.json| S[(SerpApi)]
    S --> M --> A
```

### Typical tools exposed

| MCP tool          | Backed by engine       | Returns |
|-------------------|------------------------|---------|
| `search`          | `google`               | `organic_results` |
| `news_search`     | `google_news`          | `news_results`    |
| `image_search`    | `google_images`        | `images_results`  |
| `maps_search`     | `google_maps`          | `local_results`   |
| `scholar_search`  | `google_scholar`       | `organic_results` |

The server needs the `SERPAPI_API_KEY` in its environment; the client never sees the key.

> Verification needed: confirm the official SerpApi MCP server, its tool names, and configuration at <https://serpapi.com> / its repository.

### Minimal MCP tool handler (concept, Python)

```python
# inside an MCP server's tool handler
import os, requests

def handle_search(query: str, num: int = 5):
    data = requests.get("https://serpapi.com/search.json", params={
        "engine": "google", "q": query, "num": num,
        "api_key": os.environ["SERPAPI_API_KEY"],
    }, timeout=30).json()
    return [
        {"title": r["title"], "url": r["link"], "snippet": r.get("snippet", "")}
        for r in data.get("organic_results", [])[:num]
    ]
```

---

## SERP results as RAG context

Instead of (or in addition to) a vector store, retrieve live web results and inject them as grounded context.

```mermaid
flowchart LR
    Q[User query] --> R[Rewrite to search query]
    R --> S[(SerpApi /search.json)]
    S --> C[Top organic_results: title+url+snippet+date]
    C --> P[Build prompt: context + question + cite instruction]
    P --> L[LLM]
    L --> O[Answer with [n] citations + freshness note]
```

### Build a cited, fresh context block

```python
import os, requests
from datetime import date

def rag_context(query: str, k: int = 5) -> tuple[str, list[dict]]:
    data = requests.get("https://serpapi.com/search.json", params={
        "engine": "google", "q": query, "num": k, "hl": "en", "gl": "us",
        "api_key": os.environ["SERPAPI_API_KEY"],
    }, timeout=30).json()

    sources, blocks = [], []
    for i, r in enumerate(data.get("organic_results", [])[:k], start=1):
        sources.append({"n": i, "title": r["title"], "url": r["link"]})
        blocks.append(f"[{i}] {r['title']}\nURL: {r['link']}\n{r.get('snippet','')}")

    context = (
        f"Retrieved on {date.today().isoformat()} via Google search for '{query}'.\n\n"
        + "\n\n".join(blocks)
    )
    return context, sources


def build_prompt(question: str) -> str:
    context, sources = rag_context(question)
    return (
        "Answer the question using ONLY the context below. Cite sources inline as [n].\n"
        "If the context is insufficient, say so. Mention how fresh the data is.\n\n"
        f"### Context\n{context}\n\n### Question\n{question}\n"
    )
```

---

## Freshness & citation guidance

| Concern    | Recommendation |
|------------|----------------|
| Freshness  | Use `google_news` for recent events; record retrieval timestamp; consider `no_cache=true` for time-critical facts. |
| Authority  | Use `google_scholar` for academic claims. |
| Citations  | Always carry the `link` into the prompt; instruct the model to cite `[n]` and never invent URLs. |
| Cost       | Cache by query; keep `k` small; reuse retrieved context across turns when relevant. |

## See also

- [LLM search tool](./01-llm-search-tool.md)
- [Caching, cost & limits](../05-production-patterns/01-caching-cost-and-limits.md)
