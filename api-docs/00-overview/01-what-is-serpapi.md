# What is SerpApi?

SerpApi is a **real-time search-results scraping API**. You send an HTTP `GET` request describing what you want to search, and SerpApi returns the search engine results page (SERP) parsed into structured JSON.

---

## The problem it solves

Scraping search engines yourself is hard and fragile:

| Challenge                         | What you'd have to build                              | SerpApi handles it |
|-----------------------------------|------------------------------------------------------|--------------------|
| IP blocking / rate limits         | Large rotating residential/datacenter proxy pool     | Yes                |
| CAPTCHAs                          | CAPTCHA-solving pipeline                              | Yes                |
| JavaScript-rendered pages         | Headless browser farm                                 | Yes                |
| HTML changes break your parser    | Continuous parser maintenance                         | Yes                |
| Geo-targeted / localized results  | Geo-distributed exit nodes + locale handling          | Yes                |
| Legal / compliance scaffolding    | Monitoring, opt-out handling                           | Partially*         |

\* You remain responsible for how you use scraped data. See [security-and-keys](../05-production-patterns/02-security-and-keys.md).

With SerpApi, all of that becomes one request:

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=best running shoes 2026" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## Engines

The core abstraction is the **engine**. A single uniform API surface fronts 45+ different search sources. You pick one with the `engine` parameter:

- Web search: `google`, `bing`, `duckduckgo`, `baidu`, `yahoo`, `yandex`
- Specialized Google: `google_news`, `google_images`, `google_maps`, `google_scholar`, `google_shopping`, `google_jobs`, `google_trends`, `google_finance`, `google_flights`, `google_hotels`, ...
- E-commerce: `walmart`, `ebay`, `home_depot`
- Media & apps: `youtube`, `apple_app_store`
- Local & regional: `yelp`, `naver`

Each engine returns the result blocks that make sense for it. Google returns `organic_results` and possibly `knowledge_graph`, `related_questions`, etc. Google News returns `news_results`. Google Maps returns `local_results`. See the [engines catalog](./03-engines-catalog.md).

---

## Sync vs async

| Mode  | How                      | Behavior                                                                 | Use when |
|-------|--------------------------|--------------------------------------------------------------------------|----------|
| Sync  | default                  | Request blocks until the scrape completes, then returns the full JSON.  | Single, interactive queries |
| Async | add `async=true`         | Returns immediately with `search_metadata.id` and status `Processing`; you poll the [search archive](../02-api-reference/04-pagination-async-caching.md). | Large batches, high throughput |

```bash
# async: returns immediately
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=quarterly earnings" \
  --data-urlencode "async=true" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
# -> later: GET /searches/{id}.json
```

---

## Where it fits in an AI application

SerpApi is the **grounding / retrieval layer** for AI agents that need fresh, real-world information the model wasn't trained on.

```mermaid
flowchart LR
    U[User question] --> A[LLM Agent]
    A -->|tool call: web_search| P[Your backend proxy]
    P -->|GET /search.json| S[(SerpApi)]
    S -->|engine scrape| G[Google / Bing / News / Maps ...]
    G --> S
    S -->|structured JSON| P
    P -->|organic_results + links| A
    A -->|answer with citations| U
```

The agent calls a `web_search` tool, your backend proxies the request to SerpApi (keeping the API key server-side), and the parsed `organic_results` become context the LLM can cite. See [04-agent-integrations](../04-agent-integrations/).

---

## Next steps

- [Core use cases](./02-core-use-cases.md)
- [Engines catalog](./03-engines-catalog.md)
- [Create an account and API key](../01-getting-started/01-create-account-and-api-key.md)

> Verification needed: confirm engine availability and behavior with <https://serpapi.com/search-api>.
