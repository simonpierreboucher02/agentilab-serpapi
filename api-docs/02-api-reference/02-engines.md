# Engines reference

Each engine is selected with `engine=` and accepts a base set of [common parameters](./01-search-endpoint.md) plus its own engine-specific ones. Below are the most-used engines with their key parameters, main result block, and a runnable curl example.

> Verification needed: confirm engine-specific parameters and blocks at <https://serpapi.com/search-api>.

---

## `google` — Google Search

- **Query param:** `q`
- **Key params:** `location`, `google_domain`, `gl`, `hl`, `num`, `start`, `device`, `tbm` (search type), `tbs` (filters/time), `safe`
- **Main block:** `organic_results` (also `knowledge_graph`, `related_questions`, `answer_box`, `ads`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=large language models" \
  --data-urlencode "gl=us" --data-urlencode "hl=en" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `google_news` — Google News

- **Query param:** `q` (or `topic_token`, `publication_token`, `story_token`)
- **Key params:** `gl`, `hl`, `so` (sort)
- **Main block:** `news_results` (`title`, `link`, `source`, `date`, `snippet`, `thumbnail`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_news" \
  --data-urlencode "q=renewable energy" \
  --data-urlencode "gl=us" --data-urlencode "hl=en" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `google_images` — Google Images

- **Query param:** `q`
- **Key params:** `tbs` (size/color/type filters), `gl`, `hl`, `device`
- **Main block:** `images_results` (`position`, `thumbnail`, `original`, `title`, `link`, `source`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_images" \
  --data-urlencode "q=northern lights" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `google_maps` — Google Maps

- **Query param:** `q`; geographic focus via `ll` (`@lat,long,zoomz`)
- **Key params:** `type` (`search` | `place`), `place_id`, `hl`, `gl`
- **Main block:** `local_results` (`title`, `place_id`, `rating`, `reviews`, `address`, `gps_coordinates`, `hours`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_maps" \
  --data-urlencode "q=coffee" \
  --data-urlencode "ll=@30.2672,-97.7431,14z" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `google_scholar` — Google Scholar

- **Query param:** `q`
- **Key params:** `cites`, `as_ylo`/`as_yhi` (year range), `hl`, `num`, `start`
- **Main block:** `organic_results` (`title`, `link`, `publication_info`, `inline_links.cited_by`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_scholar" \
  --data-urlencode "q=graph neural networks" \
  --data-urlencode "as_ylo=2022" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `google_shopping` — Google Shopping

- **Query param:** `q`
- **Key params:** `gl`, `hl`, `num`, `tbs` (price/condition filters)
- **Main block:** `shopping_results` (`title`, `price`, `extracted_price`, `link`, `source`, `rating`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_shopping" \
  --data-urlencode "q=4k monitor" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `google_jobs` — Google Jobs

- **Query param:** `q`
- **Key params:** `location`, `gl`, `hl`, `next_page_token`, `chips` (filters)
- **Main block:** `jobs_results` (`title`, `company_name`, `location`, `via`, `description`, `detected_extensions`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_jobs" \
  --data-urlencode "q=data engineer" \
  --data-urlencode "location=Austin, Texas" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `google_trends` — Google Trends

- **Query param:** `q` (comma-separated for comparison)
- **Key params:** `data_type` (`TIMESERIES`, `GEO_MAP`, `RELATED_QUERIES`, ...), `geo`, `date`, `cat`
- **Main block:** `interest_over_time` / `compared_breakdown_by_region` / `related_queries`

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_trends" \
  --data-urlencode "q=bitcoin,ethereum" \
  --data-urlencode "data_type=TIMESERIES" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `bing` — Bing Search

- **Query param:** `q`
- **Key params:** `cc` (country), `mkt`, `count`, `first` (offset), `device`
- **Main block:** `organic_results`

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=bing" \
  --data-urlencode "q=climate policy" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `duckduckgo` — DuckDuckGo

- **Query param:** `q`
- **Key params:** `kl` (region, e.g. `us-en`), `safe`
- **Main block:** `organic_results`

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=duckduckgo" \
  --data-urlencode "q=privacy tools" \
  --data-urlencode "kl=us-en" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `youtube` — YouTube

- **Query param:** `search_query` (not `q`)
- **Key params:** `gl`, `hl`, `sp` (filters/sort)
- **Main block:** `video_results` (`title`, `link`, `channel`, `views`, `published_date`, `length`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=youtube" \
  --data-urlencode "search_query=python tutorial" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `walmart` — Walmart

- **Query param:** `query` (not `q`)
- **Key params:** `page`, `sort`, `min_price`, `max_price`, `store_id`
- **Main block:** `organic_results` (`title`, `primary_offer.offer_price`, `product_id`, `rating`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=walmart" \
  --data-urlencode "query=usb c cable" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## `ebay` — eBay

- **Query param:** `_nkw`
- **Key params:** `ebay_domain` (e.g. `ebay.com`), `_pgn` (page), `_salic` (location)
- **Main block:** `organic_results` (`title`, `price`, `link`, `condition`, `shipping`)

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=ebay" \
  --data-urlencode "_nkw=vintage camera" \
  --data-urlencode "ebay_domain=ebay.com" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## Summary table

| `engine=`        | Query param     | Main block        |
|------------------|-----------------|-------------------|
| `google`         | `q`             | `organic_results` |
| `google_news`    | `q`             | `news_results`    |
| `google_images`  | `q`             | `images_results`  |
| `google_maps`    | `q` + `ll`      | `local_results`   |
| `google_scholar` | `q`             | `organic_results` |
| `google_shopping`| `q`             | `shopping_results`|
| `google_jobs`    | `q`             | `jobs_results`    |
| `google_trends`  | `q`             | `interest_over_time` |
| `bing`           | `q`             | `organic_results` |
| `duckduckgo`     | `q`             | `organic_results` |
| `youtube`        | `search_query`  | `video_results`   |
| `walmart`        | `query`         | `organic_results` |
| `ebay`           | `_nkw`          | `organic_results` |

> Verification needed: confirm exact engine params/blocks at <https://serpapi.com/search-api>.
