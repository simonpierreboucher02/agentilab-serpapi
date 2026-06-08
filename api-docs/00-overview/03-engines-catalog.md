# Engines catalog

SerpApi exposes **45+ engines** through one API. Select an engine with the `engine` parameter. Each engine returns a primary result block (plus engine-specific extras).

> SerpApi adds and updates engines regularly.
> **Verification needed:** confirm the exhaustive, current list at <https://serpapi.com/search-api>.

---

## Google family

| `engine=`                 | Source                       | Primary result block        |
|---------------------------|------------------------------|-----------------------------|
| `google`                  | Google Search                | `organic_results`           |
| `google_light`            | Google (lightweight/faster)  | `organic_results`           |
| `google_images`           | Google Images                | `images_results`            |
| `google_videos`           | Google Videos                | `video_results`             |
| `google_news`             | Google News                  | `news_results`              |
| `google_shopping`         | Google Shopping              | `shopping_results`          |
| `google_maps`             | Google Maps                  | `local_results`             |
| `google_maps_reviews`     | Google Maps reviews          | `reviews`                   |
| `google_local`            | Google Local (3-pack)        | `local_results`             |
| `google_jobs`             | Google Jobs                  | `jobs_results`              |
| `google_scholar`          | Google Scholar               | `organic_results`           |
| `google_scholar_profiles` | Scholar author profiles      | `profiles`                  |
| `google_scholar_author`   | Scholar single author        | `articles`, `cited_by`      |
| `google_patents`          | Google Patents               | `organic_results`           |
| `google_trends`           | Google Trends                | `interest_over_time`        |
| `google_autocomplete`     | Google autocomplete          | `suggestions`               |
| `google_finance`          | Google Finance               | `markets`, `summary`        |
| `google_flights`          | Google Flights               | `best_flights`, `other_flights` |
| `google_hotels`           | Google Hotels                | `properties`                |
| `google_events`           | Google Events                | `events_results`            |
| `google_play`             | Google Play store            | `organic_results`           |
| `google_lens`             | Google Lens (image)          | `visual_matches`            |
| `google_ai_overview`      | Google AI Overview           | `ai_overview`               |
| `google_reverse_image`    | Google reverse image search  | `image_results`             |

---

## Bing

| `engine=`        | Source        | Primary result block |
|------------------|---------------|----------------------|
| `bing`           | Bing Search   | `organic_results`    |
| `bing_news`      | Bing News     | `organic_results`    |
| `bing_images`    | Bing Images   | `images_results`     |
| `bing_shopping`  | Bing Shopping | `shopping_results`   |

---

## Other web search engines

| `engine=`        | Source         | Primary result block |
|------------------|----------------|----------------------|
| `duckduckgo`     | DuckDuckGo     | `organic_results`    |
| `baidu`          | Baidu          | `organic_results`    |
| `baidu_news`     | Baidu News     | `news_results`       |
| `yahoo`          | Yahoo Search   | `organic_results`    |
| `yahoo_images`   | Yahoo Images   | `images_results`     |
| `yahoo_shopping` | Yahoo Shopping | `shopping_results`   |
| `yandex`         | Yandex         | `organic_results`    |
| `yandex_images`  | Yandex Images  | `images_results`     |
| `naver`          | Naver (Korea)  | `organic_results`    |

---

## E-commerce

| `engine=`         | Source           | Primary result block        |
|-------------------|------------------|-----------------------------|
| `ebay`            | eBay             | `organic_results`           |
| `walmart`         | Walmart search   | `organic_results`           |
| `walmart_product` | Walmart product  | `product_result`            |
| `home_depot`      | Home Depot       | `products`                  |

---

## Media, apps & local

| `engine=`          | Source             | Primary result block |
|--------------------|--------------------|----------------------|
| `youtube`          | YouTube            | `video_results`      |
| `apple_app_store`  | Apple App Store    | `organic_results`    |
| `yelp`             | Yelp               | `organic_results`    |
| `yelp_reviews`     | Yelp reviews       | `reviews`            |

---

## Notes on query parameter naming

The query parameter name differs per engine:

| Engine                        | Query param      |
|-------------------------------|------------------|
| Most (google, bing, ...)      | `q`              |
| `youtube`                     | `search_query`   |
| `walmart`, `home_depot`       | `query`          |
| `google_maps` (coordinates)   | `q` + `ll`       |

See [engines reference](../02-api-reference/02-engines.md) for engine-specific parameters.

> Verification needed: this catalog reflects the engines verified in 2026. Confirm the complete current set at <https://serpapi.com/search-api>.
