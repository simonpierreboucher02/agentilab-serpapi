# OpenAI & Anthropic tool definitions

Both OpenAI function calling and Anthropic tool use can call a `serpapi_search` tool backed by `/search.json`. The shared executor lives in [the LLM search tool page](./01-llm-search-tool.md) as `web_search`; here we wire it into each SDK and always surface source links for citation.

```python
# shared executor (see 01-llm-search-tool.md)
import os, requests

def serpapi_search(query: str, engine: str = "google", num: int = 5) -> dict:
    data = requests.get("https://serpapi.com/search.json", params={
        "engine": engine, "q": query, "num": num,
        "hl": "en", "gl": "us", "api_key": os.environ["SERPAPI_API_KEY"],
    }, timeout=30).json()
    if "error" in data:
        return {"error": data["error"], "results": []}
    rows = data.get("organic_results") or data.get("news_results") or []
    return {"query": query, "results": [
        {"title": r.get("title"), "url": r.get("link"), "snippet": r.get("snippet")}
        for r in rows[:num]
    ]}
```

---

## OpenAI (function calling)

```python
import json
from openai import OpenAI

client = OpenAI()

tools = [{
    "type": "function",
    "function": {
        "name": "serpapi_search",
        "description": "Search the live web; returns titles, URLs, snippets to cite.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string"},
                "engine": {"type": "string", "enum": ["google", "google_news", "bing"]},
                "num": {"type": "integer"},
            },
            "required": ["query"],
        },
    },
}]

messages = [{"role": "user", "content": "What are the latest developments in fusion energy?"}]

resp = client.chat.completions.create(model="gpt-4o", messages=messages, tools=tools)
msg = resp.choices[0].message

if msg.tool_calls:
    messages.append(msg)
    for call in msg.tool_calls:
        args = json.loads(call.function.arguments)
        result = serpapi_search(**args)
        messages.append({
            "role": "tool",
            "tool_call_id": call.id,
            "content": json.dumps(result),
        })
    final = client.chat.completions.create(model="gpt-4o", messages=messages, tools=tools)
    print(final.choices[0].message.content)  # answer with cited source URLs
```

---

## Anthropic (tool use)

```python
import anthropic

client = anthropic.Anthropic()

tools = [{
    "name": "serpapi_search",
    "description": "Search the live web; returns titles, URLs, snippets to cite.",
    "input_schema": {
        "type": "object",
        "properties": {
            "query": {"type": "string"},
            "engine": {"type": "string", "enum": ["google", "google_news", "bing"]},
            "num": {"type": "integer"},
        },
        "required": ["query"],
    },
}]

messages = [{"role": "user", "content": "What are the latest developments in fusion energy?"}]

resp = client.messages.create(
    model="claude-sonnet-4-5",
    max_tokens=1024,
    tools=tools,
    messages=messages,
)

# handle tool_use blocks
if resp.stop_reason == "tool_use":
    messages.append({"role": "assistant", "content": resp.content})
    tool_results = []
    for block in resp.content:
        if block.type == "tool_use":
            result = serpapi_search(**block.input)
            tool_results.append({
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": str(result),
            })
    messages.append({"role": "user", "content": tool_results})

    final = client.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=1024,
        tools=tools,
        messages=messages,
    )
    print(final.content[0].text)  # answer with cited source URLs
```

> Model IDs above are illustrative. Use the current model names for your SDK version.

---

## Always cite source links

Add a system instruction so the model attributes claims to the URLs returned by `serpapi_search`:

```
You are a research assistant. When you use information from a search result,
cite it inline as [n] and list the corresponding URLs at the end. Never
fabricate URLs; only cite links returned by serpapi_search.
```

| Provider  | Tool field name | Result field name |
|-----------|-----------------|-------------------|
| OpenAI    | `tools[].function` | `role: "tool"` message |
| Anthropic | `tools[]` (`input_schema`) | `tool_result` content block |

## See also

- [LLM search tool](./01-llm-search-tool.md)
- [MCP and RAG](./03-mcp-and-rag.md)
