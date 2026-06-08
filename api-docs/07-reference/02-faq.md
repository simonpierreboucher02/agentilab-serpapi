# FAQ

### 1. What is SerpApi in one sentence?
A real-time API that scrapes search engine results and returns them as structured JSON, handling proxies, CAPTCHAs, and parsing for you.

### 2. What's the base URL and main endpoint?
Base URL `https://serpapi.com`. Main endpoint `GET /search.json?engine=<engine>&q=<query>&api_key=...`.

### 3. How do I authenticate?
Pass your key as the `api_key` query parameter on every request. There are no headers or OAuth.

### 4. Are all requests GET?
Yes. Every SerpApi request is an HTTP `GET`; output defaults to JSON (`/search.json`). You can also use `/search?output=html`.

### 5. How is pricing calculated?
By number of searches per month. Each fresh search counts; cached hits generally do not. Check usage with `/account.json`.

### 6. How do I check my remaining quota?
`GET /account.json?api_key=...` returns `searches_per_month`, `this_month_usage`, `plan_searches_left`, and `total_searches_left`. This call doesn't consume a search.

### 7. Which engines are available?
45+, including the Google family (search, news, images, maps, scholar, shopping, jobs, trends, ...), Bing, DuckDuckGo, Baidu, Yahoo, Yandex, eBay, Walmart, Home Depot, YouTube, Apple App Store, Naver, and Yelp. See the [engines catalog](../00-overview/03-engines-catalog.md).

### 8. Why don't I see `organic_results`?
The block depends on the engine. News engines return `news_results`, images return `images_results`, maps return `local_results`, etc. Also use optional access — blocks like `knowledge_graph` appear only when the engine shows them.

### 9. The query parameter isn't `q` for some engines?
Correct. YouTube uses `search_query`, Walmart/Home Depot use `query`, eBay uses `_nkw`, and Google Maps can use `ll`.

### 10. How do I localize results?
Set `gl` (country), `hl` (language), and `location` (a canonical name from `/locations.json`). For maps, use `ll`.

### 11. How does pagination work?
Use `start` (offset) and `num` (page size); read `serpapi_pagination` for ready-made next URLs. Some engines use tokens (e.g. `next_page_token` for `google_jobs`).

### 12. What is async mode for?
`async=true` returns immediately with a search `id`; you poll `/searches/{id}.json`. Best for large batches so you don't block per request.

### 13. When should I use `no_cache=true`?
When freshness is critical (rank tracking, live prices, breaking news). It forces a fresh scrape and bills as a search.

### 14. How do I handle errors?
Check for a top-level `error` field and `search_metadata.status == "Error"`. `401` = bad key; `429` = rate/quota limit; retry `429`/`5xx` with backoff.

### 15. Is there an official SDK?
Yes — Python `pip install serpapi` (legacy `google-search-results`) and JavaScript `npm install serpapi`.

### 16. Can I call SerpApi from the browser?
No — that exposes your key. Route through a backend proxy. See [security-and-keys](../05-production-patterns/02-security-and-keys.md).

### 17. How do I use SerpApi with an LLM agent?
Wrap `/search.json` as a `web_search` / `serpapi_search` tool, return numbered sources, and instruct the model to cite them. See [agent integrations](../04-agent-integrations/01-llm-search-tool.md).

### 18. Can I retrieve a past search?
Yes — by its `search_metadata.id` at `/searches/{id}.json` (alias `/search-archive/{id}.json`).

> Verification needed: confirm current plans, engines, and parameters at <https://serpapi.com/search-api>.
