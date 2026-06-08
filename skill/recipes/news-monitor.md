# Recipe — News Monitor

## Goal

Retrieve recent news on a topic, with sources and dates, for current-events questions or ongoing monitoring.

## When to use

Recency matters: breaking news, "latest on X", tracking a topic/company/event over time.

## Inputs

| Input | Required | Notes |
|-------|----------|-------|
| `q` | Yes | News topic |
| `gl` | Optional | Country (e.g. `us`) |
| `hl` | Optional | Language (e.g. `en`) |
| `location` | Optional | Localized news |

## Steps

1. Confirm freshness is the reason to search (otherwise reuse known info).
2. (Multi-step/recurring task) Check budget with `serpapi_account`.
3. Call `serpapi_google_news` with `q` (+ `gl`/`hl`).
4. Read `news_results`: `title`, `link`, `source.name`, `date`, `snippet`.
5. Sort/scan by `date`; prefer the most recent, reputable sources.
6. Synthesize a dated, cited summary; follow `link`s for specifics.

## Output

A short summary of recent developments, each item citing its source and date.

## Example

Call:

```json
{ "name": "serpapi_google_news", "arguments": { "q": "mars sample return mission", "gl": "us", "hl": "en" } }
```

Result (abridged):

```json
{
  "search_metadata": { "status": "Success", "created_at": "2026-05-31 13:00:00 UTC" },
  "news_results": [
    { "position": 1, "title": "Agency revises Mars sample return timeline", "link": "https://news.example.com/msr", "source": { "name": "SpaceWire" }, "date": "05/30/2026, 08:00 AM", "snippet": "The mission's schedule was updated ..." }
  ]
}
```

Answer:

> As of 2026-05-31, recent reporting says the Mars sample return timeline was revised [1].
> [1] Agency revises Mars sample return timeline — SpaceWire, 05/30/2026 — https://news.example.com/msr

## Edge cases

- **Empty `news_results`:** topic too niche — broaden the query or fall back to `serpapi_google`.
- **Stale-looking results:** set `no_cache: true` to force a fresh fetch (costs a credit).
- **Region-specific coverage:** set `gl`/`hl`/`location` to the relevant locale.

## Production notes

- For recurring monitoring, schedule periodic runs and dedup by `link`; track budget via `serpapi_account`.
- Always include source name and date in the output.
- Cache the last run's results to avoid redundant identical searches.
