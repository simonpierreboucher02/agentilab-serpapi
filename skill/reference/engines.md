# Reference — Engines

SerpApi supports 45+ engines. This page maps a task to the right tool (or the right `engine=` value for the generic `serpapi_search` tool).

---

## Dedicated tools

| Task | Tool | Engine | Query param |
|------|------|--------|-------------|
| General web search | `serpapi_google` | `google` | `q` |
| News / current events | `serpapi_google_news` | `google_news` | `q` |
| Images | `serpapi_google_images` | `google_images` | `q` |
| Local businesses / maps | `serpapi_google_maps` | `google_maps` | `q` (+ `ll`) |
| Academic papers | `serpapi_google_scholar` | `google_scholar` | `q` |
| Products / shopping | `serpapi_google_shopping` | `google_shopping` | `q` |
| Videos | `serpapi_youtube` | `youtube` | `search_query` |

## Via the generic tool (`serpapi_search`)

Use `serpapi_search` with `engine` + `params` when no dedicated tool exists.

| Task | `engine=` | Result block | Notes |
|------|-----------|--------------|-------|
| Jobs | `google_jobs` | `jobs_results` | `q`, `location` |
| Search-interest trends | `google_trends` | `interest_over_time` | `q`, `data_type`, `geo`, `date` |
| Local pack (alt) | `google_local` | `local_results` | `q`, `location` |
| Finance | `google_finance` | `markets`, `summary` | ticker in `q` |
| Flights | `google_flights` | `best_flights` | route params |
| Events | `google_events` | `events_results` | `q`, `location` |
| Bing web search | `bing` | `organic_results` | `q`, `cc` |
| DuckDuckGo | `duckduckgo` | `organic_results` | `q`, `kl` |
| Yahoo | `yahoo` | `organic_results` | `p` |
| Baidu | `baidu` | `organic_results` | `q` |
| Yandex | `yandex` | `organic_results` | `text` |
| Amazon | `amazon` | `organic_results` | `k` |
| Walmart | `walmart` | `organic_results` | `query` |
| eBay | `ebay` | `organic_results` | `_nkw` |
| Home Depot | `home_depot` | `products` | `q` |

> Parameter names vary by engine. Bing uses `q`, Yahoo uses `p`, Yandex uses `text`, Amazon uses `k`, Walmart uses `query`, eBay uses `_nkw`. Always use the engine's own parameter names.

---

## How to choose

1. Match the **intent** (web, news, image, local, academic, product, video, job, trend, e-commerce).
2. Use the dedicated tool if one exists; otherwise `serpapi_search`.
3. For e-commerce price comparison across one retailer, use that retailer's engine (`amazon`, `walmart`, `ebay`); for cross-seller comparison use `google_shopping`.
4. For "what's trending / interest over time", use `google_trends` (relative interest 0–100, not absolute counts).

---

## Catalog pointer

The full, authoritative engine catalog and per-engine parameter list lives in SerpApi's API docs.

> Verification needed: confirm the current engine list and parameters at https://serpapi.com/search-api
