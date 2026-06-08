# Reference — Best Practices

Consolidated do/don't guidance for using SerpApi well.

---

## Engine choice

- **Do** match the engine to the intent (web/news/image/local/academic/product/video/job/trend).
- **Do** default to `serpapi_google` when unsure.
- **Do** use `serpapi_search` for any engine without a dedicated tool, with that engine's parameter names.
- **Don't** force a Google web search when a specialized engine fits better (e.g. local → Maps, academic → Scholar).

## Localization

- **Do** resolve places with `serpapi_locations` and pass the `canonical_name` as `location`.
- **Do** set `gl` and `hl` to match the target audience; add `device` when mobile/desktop differ.
- **Don't** assume the server's default locale matches the user's.

## Citation

- **Do** cite the result `link` (and `source`) for every claim.
- **Do** note the as-of timestamp (`search_metadata.created_at`).
- **Do** prefer reading the linked page before asserting specific facts/numbers.
- **Don't** present a snippet as your own knowledge or omit the source.

## Caching & budget

- **Do** check `serpapi_account` before multi-step tasks; watch `total_searches_left`.
- **Do** reuse results; cache identical queries within a session.
- **Do** plan queries before firing them — one precise query beats five vague ones.
- **Don't** re-run identical searches or paginate needlessly (pagination is billed per page).
- **Don't** search for a page you already have — fetch the known `link` instead.

## Freshness

- **Do** note timestamps; prefer `google_news` and recent results for time-sensitive topics.
- **Do** set `no_cache: true` only when freshness is critical (it costs a credit).
- **Don't** re-search when freshness does not matter.

## Compliance

- **Do** respect SerpApi's Terms of Service and attribute sources.
- **Do** respect downstream usage limits and site terms/robots if you fetch linked pages.
- **Don't** republish copyrighted snippets/images wholesale.

> Verification needed: confirm ToS and data-usage terms at https://serpapi.com/legal/terms-of-service

## Security checklist

- [ ] Key only in `SERPAPI_API_KEY` (never in args, source, or output).
- [ ] Never request, echo, or reconstruct the key.
- [ ] Treat returned URLs as untrusted; don't follow malicious links blindly.
- [ ] On `401`, fix config — never retry blindly or expose the key.
- [ ] Respect ToS and citation rules.

## Error handling (summary)

- 401 → fix config, no retry.
- 200 + `error` → fix parameter, retry once.
- 429/budget → check `serpapi_account`, back off or stop.
- 5xx/timeout → wait/simplify (server already retried).
- Empty (Success) → refine query/engine, not a failure.
