# Recipe — Local Search

## Goal

Find local businesses or places (restaurants, shops, services) with ratings and addresses, for a specific area.

## When to use

The question is location-bound: "best X near me", "Y in [city]", addresses, hours, ratings of local places.

## Inputs

| Input | Required | Notes |
|-------|----------|-------|
| `q` | Yes | Business/place query |
| `location` or `ll` | Strongly recommended | Resolve `location` via `serpapi_locations`, or use `ll` = `@lat,lng,zoom` |
| `gl` / `hl` | Optional | Country / language |

## Steps

1. Resolve the place with `serpapi_locations` (take `canonical_name`) — or get `ll` coordinates.
2. (Multi-step task) Check budget with `serpapi_account`.
3. Call `serpapi_google_maps` with `q` and `location`/`ll`.
4. Read `local_results`: `title`, `rating`, `reviews`, `address`, `phone`, `place_id`.
5. Optionally cross-check with `serpapi_google` for editorial "best of" lists.
6. Synthesize a ranked, cited answer noting that ratings are point-in-time.

## Output

A short ranked list with names, ratings/reviews, addresses, and an as-of date.

## Example

Resolve location:

```json
{ "name": "serpapi_locations", "arguments": { "q": "Austin", "limit": 1 } }
```

→ `canonical_name: "Austin,Texas,United States"`.

Maps search:

```json
{ "name": "serpapi_google_maps", "arguments": { "q": "tacos", "location": "Austin,Texas,United States", "hl": "en" } }
```

Result (abridged):

```json
{
  "search_metadata": { "status": "Success", "created_at": "2026-05-31 12:40:00 UTC" },
  "local_results": [
    { "position": 1, "title": "Veracruz All Natural", "rating": 4.7, "reviews": 5200, "address": "1704 E Cesar Chavez St, Austin, TX" }
  ]
}
```

Answer:

> Top-rated tacos in Austin (as of 2026-05-31): Veracruz All Natural — 4.7 stars, 5,200+ reviews, 1704 E Cesar Chavez St [Google Maps via SerpApi].

## Edge cases

- **Ambiguous city** (e.g. Portland OR vs ME): pick the larger/likeliest and confirm with the user if it matters.
- **Empty `local_results`:** add coordinates (`ll`) or broaden the query.
- **"Near me" with no location:** ask the user for the area or supply `ll`.

## Production notes

- Ratings/reviews are point-in-time — state the as-of date.
- Maps can be slower; consider raising `SERPAPI_TIMEOUT_MS`.
- One search per area/query; reuse results.
