# Example — Google Web Search (`serpapi_google`)

A complete example of a Google web search, the structured output, and how to cite it.

---

## Tool call

```json
{
  "name": "serpapi_google",
  "arguments": {
    "q": "best practices for prompt caching",
    "gl": "us",
    "hl": "en",
    "num": 5,
    "device": "desktop"
  }
}
```

| Argument | Value | Why |
|----------|-------|-----|
| `q` | `best practices for prompt caching` | The query |
| `gl` | `us` | Country bias: United States |
| `hl` | `en` | UI language: English |
| `num` | `5` | Limit to top 5 (saves nothing on cost, but trims output) |
| `device` | `desktop` | Desktop SERP layout |

---

## Example output (abridged)

```json
{
  "search_metadata": {
    "id": "664fa1b2c3d4e5f6",
    "status": "Success",
    "created_at": "2026-05-31 12:00:00 UTC",
    "total_time_taken": 1.12
  },
  "search_parameters": {
    "engine": "google",
    "q": "best practices for prompt caching",
    "gl": "us",
    "hl": "en",
    "device": "desktop"
  },
  "organic_results": [
    {
      "position": 1,
      "title": "Prompt Caching: A Practical Guide",
      "link": "https://example.com/prompt-caching-guide",
      "displayed_link": "https://example.com › guides",
      "snippet": "Cache stable prefixes, place dynamic content last, and monitor cache hit rate ..."
    },
    {
      "position": 2,
      "title": "How we cut LLM costs 80% with caching",
      "link": "https://engineering.example.org/llm-caching",
      "displayed_link": "https://engineering.example.org",
      "snippet": "We restructured prompts so the system block is reused across requests ..."
    }
  ],
  "related_questions": [
    { "question": "What is prompt caching?", "snippet": "Reusing a previously processed prompt prefix ..." }
  ]
}
```

---

## Citing the results

When you use these results in an answer, attribute each claim to its `link` and note the as-of date from `search_metadata.created_at`:

> Prompt caching guides recommend caching stable prefixes and placing dynamic content last [1]. One team reported an ~80% cost reduction after restructuring prompts to reuse the system block [2].
>
> **Sources (as of 2026-05-31):**
> [1] Prompt Caching: A Practical Guide — https://example.com/prompt-caching-guide
> [2] How we cut LLM costs 80% with caching — https://engineering.example.org/llm-caching

Best practice: follow the `link` and read the page before asserting specific numbers — a snippet is a teaser, not the source of truth.

---

## Variations

- **Localized:** first call `serpapi_locations` with `{ "q": "Berlin" }`, then pass `location: "Berlin,Berlin,Germany"` plus `gl: "de"`, `hl: "de"`.
- **Pagination:** set `start: 10` to fetch the next page (this is a *separate* billed search).
- **Mobile SERP:** set `device: "mobile"`.
