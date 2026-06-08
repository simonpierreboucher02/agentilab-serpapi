# 05 — Error Handling

The SerpApi MCP server turns network and API failures into typed MCP tool errors, and retries the failures that are worth retrying. This document describes each failure class, the server's behavior, and how an agent should react.

---

## Failure classes

### 1. `401 Invalid API key`

SerpApi returns HTTP 401 with a body like:

```json
{ "error": "Invalid API key. Your API key should be here: https://serpapi.com/manage-api-key" }
```

- **Server behavior:** does **not** retry (the key will not become valid by retrying). Surfaces an MCP error (`isError: true`) with a clear message; the key value is redacted.
- **Agent reaction:** stop and fix configuration. Verify `SERPAPI_API_KEY` is set and correct. Do not loop.

### 2. Error inside a 200 response

Some engines return HTTP 200 with an `error` field instead of results — usually because of a bad engine-specific parameter:

```json
{ "search_metadata": { "status": "Error" }, "error": "Missing query `q` parameter." }
```

- **Server behavior:** detects the `error` field / `status: "Error"` and surfaces it as a tool error rather than returning a misleadingly "successful" result.
- **Agent reaction:** read the message, correct the offending parameter (e.g. supply `q`, or use `search_query` for YouTube), and retry once with the fix.

### 3. `429 Too Many Requests`

Rate limit hit, or monthly search budget reached.

- **Server behavior:** retries with increasing backoff up to `SERPAPI_MAX_RETRIES`. If all retries are exhausted, surfaces an error.
- **Agent reaction:** back off. Check `serpapi_account` to distinguish a temporary rate limit (searches still left) from an exhausted plan (`total_searches_left` near 0). If the plan is exhausted, stop searching and inform the user.

### 4. `5xx` server errors

Transient SerpApi/upstream failures.

- **Server behavior:** retried with backoff up to `SERPAPI_MAX_RETRIES`, then surfaced as an error.
- **Agent reaction:** if it persists after the server's retries, wait and try again later, or reduce request volume.

### 5. Timeout

A request exceeds `SERPAPI_TIMEOUT_MS`.

- **Server behavior:** aborts the request; treated as retryable (retried with backoff). After exhausting retries, surfaces a timeout error.
- **Agent reaction:** consider a simpler query or, for slow engines (Scholar, Maps), advise raising `SERPAPI_TIMEOUT_MS`.

### 6. Empty results (not an error)

A valid 200 with `status: "Success"` but an empty result block (e.g. `organic_results: []`).

- **Server behavior:** returns the response as-is and may attach an empty-result note so the agent does not mistake it for a transport failure.
- **Agent reaction:** broaden or rephrase the query, drop over-narrow filters, or switch engine. Do **not** treat this as a server error.

---

## Retry policy summary

| Condition | Retried? | Notes |
|-----------|----------|-------|
| `401` Invalid API key | No | Configuration problem |
| 200 with `error` field | No | Caller must fix params |
| `429` rate limit / budget | Yes | Backoff up to `SERPAPI_MAX_RETRIES` |
| `5xx` server error | Yes | Backoff up to `SERPAPI_MAX_RETRIES` |
| Timeout | Yes | Backoff up to `SERPAPI_MAX_RETRIES` |
| Empty results | No (not a failure) | Refine query/engine |

Backoff grows between attempts to avoid hammering the API. Only transient failures consume retry budget.

---

## How an agent should react (decision flow)

```mermaid
flowchart TD
  A[Tool error returned] --> B{Error type?}
  B -->|401| C[Fix SERPAPI_API_KEY; do NOT retry]
  B -->|error in 200| D[Correct the parameter; retry once]
  B -->|429 / budget| E[Call serpapi_account]
  E --> F{searches left?}
  F -->|Yes| G[Back off, retry later]
  F -->|No / ~0| H[Stop; tell user budget exhausted]
  B -->|5xx / timeout| I[Server already retried; wait and retry or simplify]
  J[Empty results, status Success] --> K[Not an error: refine query or switch engine]
```

---

## Error message shape (MCP)

A surfaced error looks like:

```json
{
  "isError": true,
  "content": [ { "type": "text", "text": "SerpApi request failed: 401 Invalid API key. (api_key redacted)" } ]
}
```

The message is human-readable and key-redacted, so an agent can decide its next step without leaking secrets.

Next: [`06-agent-usage.md`](06-agent-usage.md).
