# 02 — Configuration

This document covers every configuration knob of the SerpApi MCP server and how to wire it into common MCP clients.

---

## Environment variables

The server reads all configuration from environment variables at startup. There is no config file.

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SERPAPI_API_KEY` | **Yes** | — | SerpApi private API key. Sent as the `api_key` query parameter on every request. The server exits on startup if this is missing. |
| `SERPAPI_BASE_URL` | No | `https://serpapi.com` | Base URL for SerpApi. Override to route through a proxy or self-hosted gateway. No trailing slash. |
| `SERPAPI_TIMEOUT_MS` | No | `30000` | Per-request timeout in milliseconds. A request exceeding this aborts and (if retryable) is retried. |
| `SERPAPI_MAX_RETRIES` | No | `3` | Maximum retry attempts on HTTP 429 and 5xx responses. Backoff increases between attempts. |
| `LOG_LEVEL` | No | `info` | Verbosity: `debug`, `info`, `warn`, `error`. All logs are written to **stderr**. |

---

## How configuration is loaded

1. On launch, the server reads the variables above from `process.env`.
2. It **validates** that `SERPAPI_API_KEY` is present and non-empty; if not, it logs an error to stderr and exits with a non-zero code (fail fast).
3. Numeric variables (`SERPAPI_TIMEOUT_MS`, `SERPAPI_MAX_RETRIES`) are parsed; invalid values fall back to defaults.
4. The API key is stored internally and **redacted** anywhere it might be logged.

Because MCP clients launch the server as a child process, the cleanest way to supply variables is the `env` block of the client's MCP config (shown below). You may also export them in the parent shell.

---

## Per-client configuration

### Claude Desktop

Edit `claude_desktop_config.json`:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "serpapi": {
      "command": "node",
      "args": ["/absolute/path/to/serpapi-mcp/dist/index.js"],
      "env": {
        "SERPAPI_API_KEY": "your_api_key_here",
        "SERPAPI_TIMEOUT_MS": "30000",
        "SERPAPI_MAX_RETRIES": "3",
        "LOG_LEVEL": "info"
      }
    }
  }
}
```

Restart Claude Desktop. The `serpapi` tools should appear in the tool list.

### Claude Code

Use the CLI to register the server (recommended):

```bash
claude mcp add serpapi \
  --env SERPAPI_API_KEY=your_api_key_here \
  -- node /absolute/path/to/serpapi-mcp/dist/index.js
```

Or add an entry under `mcpServers` in your Claude Code settings using the same JSON shape as Claude Desktop.

### Cursor

Edit `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (per-project):

```json
{
  "mcpServers": {
    "serpapi": {
      "command": "node",
      "args": ["/absolute/path/to/serpapi-mcp/dist/index.js"],
      "env": { "SERPAPI_API_KEY": "your_api_key_here" }
    }
  }
}
```

### Windsurf

Edit `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "serpapi": {
      "command": "node",
      "args": ["/absolute/path/to/serpapi-mcp/dist/index.js"],
      "env": { "SERPAPI_API_KEY": "your_api_key_here" }
    }
  }
}
```

> All clients use the same pattern: `command: node`, `args: [<absolute path to dist/index.js>]`, and an `env` block. Always use an **absolute** path — clients do not run from your project directory.

---

## Timeout and retry tuning

| Scenario | Recommended setting |
|----------|---------------------|
| Default interactive use | `SERPAPI_TIMEOUT_MS=30000`, `SERPAPI_MAX_RETRIES=3` |
| Slow/large engines (e.g. `google_maps`, `google_scholar`) | Increase timeout to `45000`–`60000` |
| Latency-sensitive UI | Lower timeout to `15000`; keep retries at `2` |
| Batch/background research | Raise `SERPAPI_MAX_RETRIES` to `4`–`5` to ride out 429 bursts |
| Behind a flaky proxy | Set `SERPAPI_BASE_URL` to the proxy and keep retries at `3` |

Retries apply only to **transient** failures (HTTP 429 and 5xx) and timeouts. Non-retryable errors (e.g. `401 Invalid API key`, malformed input) fail immediately — see [`05-error-handling.md`](05-error-handling.md).

---

## Verifying configuration

After (re)starting your client, call `serpapi_account` (no arguments). A successful response confirms the key and base URL are correct and shows your remaining budget:

```json
{ "account_status": "Active", "plan_name": "Production Plan", "searches_per_month": 15000, "total_searches_left": 14850, "this_month_usage": 150 }
```

Next: [`03-tools-reference.md`](03-tools-reference.md).
