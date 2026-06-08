# Building an LLM "web_search" tool

To let an LLM agent look things up, wrap `/search.json` in a tool the model can call. This page shows the JSON Schema, a Python implementation, and how to format `organic_results` for the model with citations.

---

## Tool JSON Schema

```json
{
  "name": "web_search",
  "description": "Search the live web and return ranked results with titles, URLs, and snippets. Use for current events, facts, and anything outside the model's knowledge.",
  "input_schema": {
    "type": "object",
    "properties": {
      "query": { "type": "string", "description": "The search query." },
      "engine": {
        "type": "string",
        "enum": ["google", "google_news", "bing", "duckduckgo"],
        "default": "google",
        "description": "Which search engine to use. Use google_news for recent news."
      },
      "num": { "type": "integer", "default": 5, "description": "How many results (1-10)." }
    },
    "required": ["query"]
  }
}
```

---

## Python implementation

```python
import os
import requests

SERPAPI_URL = "https://serpapi.com/search.json"


def web_search(query: str, engine: str = "google", num: int = 5) -> dict:
    """Execute the tool: query SerpApi and return clean, citable results."""
    params = {
        "engine": engine,
        "q": query,
        "num": max(1, min(num, 10)),
        "hl": "en",
        "gl": "us",
        "api_key": os.environ["SERPAPI_API_KEY"],
    }
    data = requests.get(SERPAPI_URL, params=params, timeout=30).json()
    if "error" in data:
        return {"error": data["error"], "results": []}

    # news engine returns news_results; web engines return organic_results
    rows = data.get("organic_results") or data.get("news_results") or []
    results = []
    for i, r in enumerate(rows[:num], start=1):
        results.append({
            "id": i,
            "title": r.get("title"),
            "url": r.get("link"),
            "snippet": r.get("snippet") or r.get("snippet_highlighted_words"),
            "source": (r.get("source", {}) or {}).get("name") if isinstance(r.get("source"), dict) else r.get("source"),
        })
    return {"query": query, "engine": engine, "results": results}
```

---

## Formatting for the model (with citations)

Give the model numbered sources it can cite as `[1]`, `[2]`, etc.

```python
def format_for_llm(payload: dict) -> str:
    if payload.get("error"):
        return f"Search failed: {payload['error']}"
    lines = [f"Search results for: {payload['query']}", ""]
    for r in payload["results"]:
        lines.append(f"[{r['id']}] {r['title']}")
        lines.append(f"    URL: {r['url']}")
        if r.get("snippet"):
            lines.append(f"    {r['snippet']}")
        lines.append("")
    lines.append("When you use a result, cite it inline like [1] and list URLs at the end.")
    return "\n".join(lines)
```

Example output fed back to the model:

```
Search results for: who won the 2026 super bowl

[1] Super Bowl LX results and recap
    URL: https://example.com/recap
    The game ended ...

When you use a result, cite it inline like [1] and list URLs at the end.
```

---

## Agent loop sketch

```mermaid
sequenceDiagram
    participant U as User
    participant M as LLM
    participant T as web_search tool
    participant S as SerpApi
    U->>M: question
    M->>T: web_search(query)
    T->>S: GET /search.json
    S-->>T: organic_results
    T-->>M: formatted, numbered sources
    M-->>U: answer with [1][2] citations
```

---

## Tips

- Encourage the model to pick `google_news` for recency-sensitive questions.
- Keep `num` small (3-5) to control tokens and cost.
- Always pass back the **URL** so the model can cite a real source.
- Cache identical queries to save quota (see [caching](../05-production-patterns/01-caching-cost-and-limits.md)).

## See also

- [OpenAI / Anthropic tools](./02-openai-and-anthropic-tools.md)
- [MCP and RAG](./03-mcp-and-rag.md)
