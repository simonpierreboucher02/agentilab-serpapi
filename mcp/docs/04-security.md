# 04 — Security

The SerpApi MCP server is designed so that a single secret — your API key — stays protected at every layer. This document explains the protections and the responsibilities they imply.

---

## 1. The API key lives only in the environment

- The key is supplied via the `SERPAPI_API_KEY` environment variable, typically through the `env` block of your MCP client config.
- It is **never** a tool argument. No tool schema accepts `api_key`; the server injects it into the outgoing `api_key` query parameter itself.
- It is **never** hardcoded in source. Keep it out of git, screenshots, and shared configs.

> Inject the key from a secret manager or shell export where possible, rather than writing it literally into a config file checked into a repo.

---

## 2. Key redaction

The server redacts the `api_key` value from:

- All log lines (stderr).
- All error messages surfaced to the client.
- Any echoed request URL.

So even at `LOG_LEVEL=debug`, a logged URL appears as `...&api_key=***REDACTED***`. Verify this behavior holds in your build if you customize logging.

---

## 3. stdout vs. stderr discipline

| Stream | Used for | Rule |
|--------|----------|------|
| **stdout** | MCP JSON-RPC protocol messages | Must contain *only* protocol traffic. Any stray write corrupts the session. |
| **stderr** | Logs, diagnostics, startup banner | All human-readable output goes here. |

A common security/operational failure is logging to stdout, which both breaks MCP and can leak data into the protocol stream. Keep logging on stderr.

---

## 4. The key is never returned to the agent

Tool results contain only SerpApi response data (`search_metadata`, `organic_results`, etc.). The key is not echoed back in `search_parameters` or anywhere else. An agent reading a tool result cannot recover the key.

---

## 5. Input validation

Before any network call, the server validates tool inputs:

- Required fields present and correctly typed (e.g. `q` is a non-empty string, `num` is a number).
- For `serpapi_search`, `engine` is a non-empty string and `params` is an object.
- Unexpected/oversized inputs are rejected with a typed error rather than forwarded blindly.

This reduces wasted searches (which cost credits) and prevents malformed requests from reaching SerpApi.

---

## 6. SERP data: Terms of Service and usage

Results are third-party content scraped from search engines and the sites they index. Treat them accordingly:

- **Attribute.** Cite the `link`/`source` fields when you use a result.
- **Do not over-extract.** Avoid wholesale republication of copyrighted snippets or images.
- **Respect SerpApi's ToS** and any downstream restrictions on how scraped data may be used or stored.
- **Respect robots/site terms** if you subsequently fetch the linked pages with a separate scraper.

> Verification needed: confirm exact data-usage and licensing terms with https://serpapi.com/legal/terms-of-service and https://serpapi.com/search-api

---

## 7. Least privilege

- Use a key scoped to the project that needs it; rotate keys per environment (dev/staging/prod) where feasible.
- Grant the server no filesystem or network access beyond reaching `SERPAPI_BASE_URL`.
- If you run the server in a container (see [`07-production-deployment.md`](07-production-deployment.md)), pass the key as a runtime secret, not a baked-in image layer.
- Monitor usage with `serpapi_account`; a sudden spike in `this_month_usage` can indicate a leaked key or a runaway agent loop.

---

## Security checklist

- [ ] Key set only via `SERPAPI_API_KEY` (env), never in args or source.
- [ ] Config files containing the key are excluded from version control.
- [ ] Logs go to stderr; stdout carries only MCP traffic.
- [ ] Redaction confirmed (no raw key in logs at `debug`).
- [ ] Results are cited; snippets/images used within licensing limits.
- [ ] Usage monitored via `serpapi_account`; keys rotated on suspicion of leak.

Next: [`05-error-handling.md`](05-error-handling.md).
