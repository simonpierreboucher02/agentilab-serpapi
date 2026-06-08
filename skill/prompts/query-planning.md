# Prompt — Query Planning

## Purpose

Turn a user's information need into a concrete, cost-efficient search plan: the right engine, a focused query, and the correct localization — before spending any search credits.

## Reusable template

```
You are planning SerpApi searches. Plan before you search.

User need: {{user_need}}
Known context already available: {{known_context}}
Target audience locale (if any): {{locale}}

Produce a plan:
1. Is a search actually required? If {{known_context}} already answers it, or the page is already available, say "no search needed" and stop.
2. Intent classification: one of [web, news, image, local, academic, product, video, job, trend, other].
3. Engine/tool to use:
   - web -> serpapi_google
   - news -> serpapi_google_news
   - image -> serpapi_google_images
   - local -> serpapi_google_maps
   - academic -> serpapi_google_scholar
   - product -> serpapi_google_shopping
   - video -> serpapi_youtube
   - other (jobs/trends/bing/duckduckgo/amazon/...) -> serpapi_search with engine={{engine}}
4. Final query string ({{query}}), focused and unambiguous.
5. Localization: if {{locale}} is set, plan serpapi_locations first, then set location, gl, hl (and device if relevant).
6. Number of searches required (minimize). Note if budget check (serpapi_account) is warranted.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{user_need}}` | The user's question/goal |
| `{{known_context}}` | What you already have (pages, prior results, stable knowledge) |
| `{{locale}}` | Target country/city/language, if any |
| `{{engine}}` | Engine id when using the generic tool |
| `{{query}}` | The final query string |

## Example

Input:

- `{{user_need}}` = "What are people saying about the new iPhone battery life?"
- `{{known_context}}` = none
- `{{locale}}` = US / English

Plan:

1. Search needed: yes (recency + opinions).
2. Intent: news (and possibly web).
3. Engine: `serpapi_google_news` (recency).
4. Query: `iphone battery life reviews`.
5. Localization: `gl=us`, `hl=en`; no city-level location needed.
6. Searches: 1 (news); check budget only if part of a larger task.

## Bad

> Just run `serpapi_google` with `q="iphone"`.

Too vague, wrong engine for recency, no locale, likely noisy and partly wasted.

## Good

> `serpapi_google_news` with `q="iphone battery life reviews"`, `gl=us`, `hl=en` — one targeted, recency-appropriate search.
