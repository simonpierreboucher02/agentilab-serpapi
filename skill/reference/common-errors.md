# Reference — Common Errors

Each error class, its cause, and the correct agent reaction. Do not react to every failure the same way.

---

## 401 — Invalid API key

**Body:**

```json
{ "error": "Invalid API key. Your API key should be here: https://serpapi.com/manage-api-key" }
```

**Cause:** missing, wrong, or expired `SERPAPI_API_KEY`.

**Correct reaction:** **Fix configuration; do NOT retry.** Retrying will never succeed. Verify the key is set in the MCP client's `env`, re-copy it from the dashboard, and validate with `serpapi_account`. Tell the user it is a setup issue. Never print or guess the key.

---

## Error inside a 200 response

**Body:**

```json
{ "search_metadata": { "status": "Error" }, "error": "Missing query `q` parameter." }
```

**Cause:** a bad engine-specific parameter (e.g. missing `q`, using `q` for YouTube instead of `search_query`, wrong `data_type` for Trends).

**Correct reaction:** read the message, **fix the parameter, and retry once**. Do not loop.

---

## 429 — Too Many Requests / budget exceeded

**Cause:** rate limit hit, or the monthly search quota is exhausted.

**Correct reaction:** the server already retried with backoff. Then:

1. Call `serpapi_account`.
2. If `total_searches_left` is near 0 → **the plan is exhausted**. Stop searching; tell the user to upgrade or wait for reset.
3. If credits remain → it was a temporary rate limit. **Back off**, reduce request volume, retry later.

---

## 5xx / timeout

**Cause:** transient SerpApi/upstream error or a request exceeding `SERPAPI_TIMEOUT_MS`.

**Correct reaction:** the server retried already. If it still fails, wait and retry later or simplify the query. For slow engines (Scholar, Maps), advise raising `SERPAPI_TIMEOUT_MS`. Do not retry in a tight loop.

---

## Empty results (NOT an error)

**Body:**

```json
{ "search_metadata": { "status": "Success" }, "organic_results": [] }
```

**Cause:** over-specific query, restrictive filters, wrong engine, or missing locale.

**Correct reaction:** this is a successful search with no matches. **Refine** the query, drop filters, add `gl`/`hl`/`location`, or switch engine. Do not treat it as a server failure and do not retry the identical query.

---

## Quick reference

| Error | Retry? | First action |
|-------|--------|--------------|
| 401 | No | Fix key in config |
| 200 + `error` | Once, after fix | Correct the parameter |
| 429 / budget | Server already did | Check `serpapi_account` |
| 5xx / timeout | Server already did | Wait / simplify |
| Empty (Success) | No (refine instead) | Broaden query / switch engine |
