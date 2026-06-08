# Reference — Parameters

Common parameters used across SerpApi engines, with guidance on when to set each. Parameter names can be engine-specific (see `engines.md`); the table below covers the most common ones.

| Parameter | Applies to | Description | Guidance |
|-----------|-----------|-------------|----------|
| `engine` | `serpapi_search` only | Engine id (e.g. `google_jobs`). | Required for the generic tool. Dedicated tools set it automatically. |
| `q` | Most Google engines, Bing, Baidu, Home Depot | The query string. | Be specific but not over-narrow. |
| `search_query` | YouTube | The query string for YouTube. | **Use this, not `q`,** for YouTube. |
| `query` | Walmart | Walmart query string. | Engine-specific name. |
| `location` | Google web/news/shopping/maps/jobs | Canonical location string. | Resolve first with `serpapi_locations`; pass `canonical_name`. |
| `ll` | Google Maps | `@lat,lng,zoom` (e.g. `@40.7,-74.0,14z`). | Use for precise map searches; alternative to `location`. |
| `gl` | Google engines | Two-letter country code (`us`, `fr`, `de`). | Set to bias results to a country. |
| `hl` | Google engines | Two-letter UI language (`en`, `de`, `pt`). | Set to control result language. |
| `num` | Google web/scholar | Number of results. | Default 10. Smaller = trimmer output; does not reduce cost. |
| `start` | Google web/scholar | Result offset for pagination. | Each page is a **separate billed search**. |
| `device` | Google engines | `desktop`, `mobile`, `tablet`. | Use `mobile` when mobile SERP matters. |
| `no_cache` | All | Force a fresh (uncached) fetch. | Set `true` only when freshness is critical; costs a credit. |
| `async` | All | Submit without waiting for results. | Advanced; for high-throughput batching. Generally leave unset for interactive use. |
| `google_domain` | Google web | Domain to query (`google.com`, `google.fr`). | Pair with `gl`/`hl` for locale fidelity. |
| `data_type` | Google Trends | `TIMESERIES`, `GEO_MAP`, etc. | Required for the right Trends view. |
| `geo` | Google Trends | Region code for trends. | E.g. `US`, `US-CA`. |

---

## Localization recipe

1. `serpapi_locations` → `{ "q": "<place>" }` → take `canonical_name`.
2. Search with `location: "<canonical_name>"`, `gl: "<country>"`, `hl: "<language>"`.
3. Add `device` if relevant.

---

## Cost-aware tips

- `num` does not change cost — one search is one credit regardless of result count.
- `start` (pagination) **does** cost an extra credit per page.
- `no_cache: true` forces a billed fresh fetch; use sparingly.
- Reuse results instead of re-querying identical strings.

> Verification needed: confirm per-engine parameter names and billing behavior at https://serpapi.com/search-api
