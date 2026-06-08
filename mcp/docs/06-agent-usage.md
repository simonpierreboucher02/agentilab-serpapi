# 06 — Agent Usage

This document explains how an autonomous agent should use the SerpApi MCP server effectively: choosing the right engine, localizing queries, citing results, respecting the search budget, and sequencing calls into a research flow.

---

## 1. Choosing the right engine

Pick the engine that matches the *intent*, not just the words.

| Intent | Tool / engine |
|--------|---------------|
| General facts, "what/who/how" | `serpapi_google` |
| Current events, recency matters | `serpapi_google_news` |
| Images, visual references | `serpapi_google_images` |
| Local businesses, "near me", maps | `serpapi_google_maps` |
| Academic papers, citations | `serpapi_google_scholar` |
| Products, prices, shopping | `serpapi_google_shopping` |
| Videos, tutorials | `serpapi_youtube` |
| Jobs, trends, Bing, DuckDuckGo, Walmart, Amazon, eBay, Baidu, Yandex, ... | `serpapi_search` (generic) with the right `engine` |

Default to `serpapi_google`. Escalate to a specialized engine only when the intent clearly calls for it.

---

## 2. Localization: use `serpapi_locations` then `location`

For geographically sensitive queries, resolve the place first:

1. Call `serpapi_locations` with the free-text place ("Austin", "Paris", "São Paulo").
2. Take the `canonical_name` (or `name`) from the result.
3. Pass it as `location` to the search tool.
4. Optionally set `gl` (country) and `hl` (language) to match the audience, and `device` if mobile/desktop differences matter.

This produces results as a local user would see them, rather than results biased to the server's IP location.

---

## 3. Citing result links

Every claim derived from a search must be attributed:

- Cite the `link` (and `source`/`displayed_link` when available) of the result you used.
- State that the data is **as of the search time** (`search_metadata.created_at`). SERPs change.
- Prefer following the `link` and reading the page (with a separate fetcher/scraper) before asserting specific facts — a snippet is a teaser, not the source of truth.

---

## 4. Cost / search-budget awareness

Each search consumes one credit against the monthly plan.

- Call `serpapi_account` at the start of a multi-step task to confirm `total_searches_left`.
- Avoid redundant searches: reuse results you already have; do not re-query identical strings.
- Batch your reasoning: plan the queries you need, then execute, rather than searching reflexively.
- Stop and inform the user if the budget is nearly exhausted.

```json
{ "account_status": "Active", "plan_name": "Production Plan", "searches_per_month": 15000, "total_searches_left": 14850, "this_month_usage": 150 }
```

---

## 5. Sequencing calls

A typical sequence: **resolve location → search → follow links → synthesize**.

- `serpapi_locations` (only for localized tasks) →
- `serpapi_google` / specialized engine →
- read the top `link`s (fetch full pages if needed) →
- synthesize a cited answer.

Do not chain dozens of searches hoping something sticks. One well-formed query usually beats five vague ones — and costs five fewer credits.

---

## 6. Sample research flow

```mermaid
flowchart TD
  A[User question] --> B{Localized?}
  B -->|Yes| C[serpapi_locations: resolve place]
  B -->|No| D[Skip]
  C --> E[serpapi_account: check budget]
  D --> E
  E --> F[Choose engine by intent]
  F --> G[serpapi_google / specialized / serpapi_search]
  G --> H{Results useful?}
  H -->|No / empty| I[Refine query or switch engine]
  I --> G
  H -->|Yes| J[Follow top links / fetch pages]
  J --> K[Synthesize answer with citations + as-of timestamp]
```

### Worked example (tool-call order)

1. `serpapi_locations` → `{ "q": "Lisbon" }` → `canonical_name: "Lisbon,Lisbon,Portugal"`.
2. `serpapi_account` → confirm `total_searches_left` > 0.
3. `serpapi_google` → `{ "q": "best coworking spaces", "location": "Lisbon,Lisbon,Portugal", "gl": "pt", "hl": "en" }`.
4. Read top 3 `link`s; fetch pages for details.
5. Answer with bullet points, each citing its `link`, noting the search date.

See [`examples/research-agent-example.md`](../examples/research-agent-example.md) for a full transcript.

Next: [`07-production-deployment.md`](07-production-deployment.md).
