# Recipe — Web Search

## Goal

Answer a general information question using Google web results, with citations.

## When to use

The user needs facts, sources, or links about a topic, and you do not already have the page. Default recipe for "find information about X".

## Inputs

| Input | Required | Notes |
|-------|----------|-------|
| `q` | Yes | The query |
| `gl` | Optional | Country bias (`us`, `fr`, ...) |
| `hl` | Optional | Language (`en`, `de`, ...) |
| `location` | Optional | For localized results (resolve via `serpapi_locations`) |
| `num` | Optional | Result count (default 10) |

## Steps

1. Confirm a search is needed (you don't already have the page).
2. (Multi-step task) Check budget with `serpapi_account`.
3. (Localized) Resolve `location` via `serpapi_locations`.
4. Call `serpapi_google` with a focused `q` (+ `gl`/`hl`/`location` as needed).
5. Read `answer_box` / `knowledge_graph` for direct answers, then `organic_results`.
6. Follow the top `link`s and read pages before asserting specifics.
7. Synthesize a cited answer with the as-of timestamp.

## Output

A concise answer with each claim attributed to a `link`, plus an as-of date.

## Example

Call:

```json
{ "name": "serpapi_google", "arguments": { "q": "what is retrieval augmented generation", "gl": "us", "hl": "en", "num": 5 } }
```

Result (abridged):

```json
{
  "search_metadata": { "status": "Success", "created_at": "2026-05-31 12:30:00 UTC" },
  "answer_box": { "answer": "RAG combines retrieval with generation ...", "title": "Retrieval-augmented generation" },
  "organic_results": [
    { "position": 1, "title": "What is RAG?", "link": "https://example.com/rag", "snippet": "RAG retrieves relevant documents ..." }
  ]
}
```

Answer:

> Retrieval-augmented generation (RAG) augments an LLM with documents fetched at query time, improving factual grounding [1] (as of 2026-05-31).
> [1] What is RAG? — https://example.com/rag

## Edge cases

- **Empty `organic_results`:** broaden/rephrase the query; add `gl`/`hl`; not an error.
- **Ambiguous topic:** add disambiguating terms.
- **Already have the URL:** skip the search; fetch the page directly.

## Production notes

- One search per distinct question; reuse results.
- `num` does not change cost; pagination (`start`) does.
- Cite links and timestamps; prefer reading pages over snippets.
