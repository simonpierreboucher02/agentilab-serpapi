# 08 — Troubleshooting

Symptom-first guide to the most common problems with the SerpApi MCP server.

---

## Server not detected by the client

**Symptoms:** the `serpapi_*` tools do not appear; client shows the server as failed or disconnected.

**Checks and fixes:**

1. Confirm the build exists: `ls /absolute/path/to/serpapi-mcp/dist/index.js`. If missing, run `npm run build`.
2. Confirm the config uses an **absolute** path in `args`. Relative paths fail because the client does not run from your project dir.
3. Confirm `command` is `node` and `node --version` is >= 18.
4. Check the client's MCP logs (stderr capture) for the startup line or an error.
5. Restart the client after editing its config.

---

## `401 Invalid API key`

**Symptoms:** every tool call fails with a 401 error.

**Fixes:**

- Confirm `SERPAPI_API_KEY` is present in the server's `env` block (or exported in the launching shell).
- Re-copy the key from the SerpApi dashboard; check for stray whitespace.
- Validate quickly by calling `serpapi_account` — it 401s on a bad key and returns plan data on a good one.
- Do **not** retry in a loop; a 401 is a config error, not a transient failure.

---

## Empty results

**Symptoms:** `status: "Success"` but `organic_results` (or other block) is `[]`.

**This is not a server error.** Fixes:

- Broaden or rephrase an over-specific query.
- Remove restrictive filters/parameters.
- Add or correct `gl`/`hl`/`location` for localized queries.
- Verify you are using the right engine for the intent.

---

## Wrong engine / parameter name

**Symptoms:** empty results or an `error` field in a 200 response.

**Fixes:**

- YouTube uses `search_query`, not `q` — using `q` returns nothing. Use `serpapi_youtube` (correct field) or the right key in `serpapi_search` `params`.
- For `serpapi_search`, double-check the engine's expected parameter names (e.g. Google Trends uses `data_type`, `geo`).
- Confirm `engine` is a valid SerpApi engine id.

> Verification needed: confirm per-engine parameter names with https://serpapi.com/search-api

---

## Rate limit / budget exceeded (`429`)

**Symptoms:** repeated 429 errors after the server's retries.

**Fixes:**

- Call `serpapi_account`. If `total_searches_left` is near 0, the monthly plan is exhausted — stop searching and upgrade or wait for reset.
- If searches remain, you hit a temporary rate limit — back off and reduce request volume.
- Increase `SERPAPI_MAX_RETRIES` modestly for bursty workloads.

---

## stdout pollution / corrupted MCP session

**Symptoms:** client reports malformed JSON-RPC; intermittent disconnects.

**Fixes:**

- Ensure **all** logging goes to stderr. Any `console.log` (stdout) in custom code corrupts the protocol stream — change it to `console.error` or the logger.
- Disable any third-party library that prints to stdout on import.

---

## ESM / module errors

**Symptoms:** `Cannot use import statement outside a module`, `ERR_REQUIRE_ESM`, or `fetch is not defined`.

**Fixes:**

- Use Node >= 18 (global `fetch`, ESM support).
- Confirm `package.json` has `"type": "module"`.
- Rebuild after Node upgrades: `npm install && npm run build`.
- Ensure imports use the compiled `dist/` output, not raw `.ts` files.

---

## Timeouts on slow engines

**Symptoms:** timeout errors on `google_scholar`, `google_maps`, or large `num`.

**Fixes:**

- Raise `SERPAPI_TIMEOUT_MS` (e.g. to `45000`–`60000`).
- Reduce `num` / pagination depth.

---

## Quick diagnostic checklist

- [ ] `node --version` >= 18
- [ ] `dist/index.js` exists (built)
- [ ] Absolute path in client config
- [ ] `SERPAPI_API_KEY` set in `env`
- [ ] `serpapi_account` returns plan data (key valid, budget left)
- [ ] Logs on stderr only
- [ ] Correct engine + parameter names for the query

If a problem persists, increase `LOG_LEVEL=debug`, reproduce, and read the stderr output (the key is redacted there).
