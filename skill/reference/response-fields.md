# Reference — Response Fields

How to read a SerpApi response and which fields to cite.

---

## Common envelope

Every successful response includes:

```json
{
  "search_metadata": { "id": "...", "status": "Success", "created_at": "...", "processed_at": "...", "total_time_taken": 1.2 },
  "search_parameters": { "engine": "google", "q": "..." },
  "...result blocks...": []
}
```

### `search_metadata`

| Field | Meaning | Use |
|-------|---------|-----|
| `id` | Unique search id | Debugging / dedup |
| `status` | `Success` or `Error` | Check before reading results |
| `created_at` | When the search ran | **Your as-of timestamp for citations** |
| `total_time_taken` | Latency (s) | Diagnostics |

### `search_parameters`

Echoes the parameters used (engine, query, locale). The `api_key` is **never** included.

### `search_information`

Some engines include `search_information` with fields like `total_results`, `query_displayed`, and `organic_results_state`. Use it to confirm whether results were returned.

---

## Primary result block — `organic_results`

Array of web results (Google, Bing, DuckDuckGo, etc.):

| Field | Meaning |
|-------|---------|
| `position` | Rank on the page |
| `title` | Result title |
| `link` | **Destination URL — cite this** |
| `displayed_link` | Human-readable URL shown in the SERP |
| `snippet` | Short excerpt (a teaser, not the full page) |

---

## Engine-specific blocks

| Engine | Block | Key fields |
|--------|-------|-----------|
| `google` | `knowledge_graph` | `title`, `type`, `description`, `source` |
| `google` | `answer_box` | `answer`, `snippet`, `title` |
| `google` | `related_questions` | `question`, `snippet` |
| `google_news` | `news_results` | `title`, `link`, `source.name`, `date`, `snippet` |
| `google_images` | `images_results` | `title`, `thumbnail`, `original`, `source`, `link` |
| `google_maps` | `local_results` | `title`, `rating`, `reviews`, `address`, `phone`, `gps_coordinates`, `place_id` |
| `google_scholar` | `organic_results` | `title`, `link`, `publication_info`, `inline_links.cited_by.total` |
| `google_shopping` | `shopping_results` | `title`, `price`, `extracted_price`, `source`, `link`, `rating` |
| `youtube` | `video_results` | `title`, `link`, `channel.name`, `views`, `length`, `published_date` |
| `google_jobs` | `jobs_results` | `title`, `company_name`, `location`, `via`, `description` |
| `google_trends` | `interest_over_time` | `timeline_data[].date`, `timeline_data[].values[].value` (0–100 relative) |

---

## Account block (`serpapi_account`)

| Field | Meaning |
|-------|---------|
| `account_status` | e.g. `Active` |
| `plan_name` | e.g. `Production Plan` |
| `searches_per_month` | Monthly quota |
| `total_searches_left` | Remaining credits — **watch this** |
| `this_month_usage` | Used so far this month |

---

## Locations array (`serpapi_locations`)

| Field | Meaning |
|-------|---------|
| `name` | Display name |
| `canonical_name` | **Value to pass as `location`** |
| `country_code` | ISO country |
| `target_type` | City / Region / Country |

---

## How to cite

1. Use the result `link` (and `source`/`displayed_link` if present) for every claim.
2. Note the as-of date from `search_metadata.created_at`.
3. For maps/shopping, also note that ratings/prices are point-in-time.
4. Trends values are relative interest (0–100), not absolute counts — say so.
5. Prefer reading the linked page before asserting specific facts.
