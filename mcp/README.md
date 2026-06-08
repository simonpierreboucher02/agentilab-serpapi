# SerpApi MCP Server

> **FEATURED** — The SerpApi MCP server gives any MCP-capable agent (Claude Desktop, Claude Code, Cursor, Windsurf, and others) real-time access to search engine results pages (SERPs) from Google, Google News, Google Images, Google Maps, Google Scholar, Google Shopping, YouTube, and **45+ other engines** through a single, typed, stdio-based server.

This server is part of **AgentiLab**. It is a runnable TypeScript MCP server (in the style of `financialmodelingprep-mcp`) that wraps the [SerpApi](https://serpapi.com) REST API and exposes **10 tools** over the Model Context Protocol (MCP) using the stdio transport.

---

## What this server does

SerpApi scrapes and structures search-engine results so you do not have to. Instead of parsing raw HTML, you receive clean JSON: `organic_results`, `knowledge_graph`, `local_results`, `news_results`, and engine-specific blocks. This MCP server makes those structured results callable as MCP tools.

Concretely, the server:

- Authenticates to SerpApi using an API key supplied via the `SERPAPI_API_KEY` environment variable (never passed as a tool argument).
- Issues `GET https://serpapi.com/search.json` for search engines, and `GET /account.json` / `GET /locations.json` for account and location lookups.
- Validates tool inputs before making a network call.
- Retries transient failures (HTTP 429 and 5xx) with backoff, up to `SERPAPI_MAX_RETRIES`.
- Enforces a request timeout (`SERPAPI_TIMEOUT_MS`).
- **Redacts the `api_key`** from all logs and error messages.
- Logs diagnostics to **stderr only** (stdout is reserved for the MCP JSON-RPC stream).
- Surfaces failures as MCP tool errors (`isError: true`) with typed, human-readable messages.

---

## MCP server vs. agent skill

AgentiLab ships **two** complementary artifacts for SerpApi. Use both together.

| | **MCP server** (`content/serpapi/mcp/`) | **Agent skill** (`content/serpapi/skill/`) |
|---|---|---|
| What it is | Executable code: a process that exposes tools over MCP | Instructions/knowledge: how an agent should *use* those tools |
| Provides | The `serpapi_*` tools your agent can call | Engine selection, citation rules, budget discipline, error reactions |
| Runtime | Node.js process launched by your MCP client | Loaded into the agent's context as guidance |
| Analogy | The hands | The playbook |

> The MCP server gives the agent the *ability* to search. The skill gives the agent the *judgment* to search well. See `content/serpapi/skill/SKILL.md`.

---

## Tools (10)

| # | Tool | Maps to | Purpose |
|---|------|---------|---------|
| 1 | `serpapi_search` | `GET /search.json` with any `engine` | **Generic** — reach ANY of SerpApi's 45+ engines via `engine` + a `params` object |
| 2 | `serpapi_google` | `engine=google` | Google web search (organic results, knowledge graph, answer box) |
| 3 | `serpapi_google_news` | `engine=google_news` | Google News articles, sources, timestamps |
| 4 | `serpapi_google_images` | `engine=google_images` | Google Images results with thumbnails and source links |
| 5 | `serpapi_google_maps` | `engine=google_maps` | Google Maps local/business results |
| 6 | `serpapi_google_scholar` | `engine=google_scholar` | Academic papers, citations, authors |
| 7 | `serpapi_google_shopping` | `engine=google_shopping` | Product listings, prices, sellers |
| 8 | `serpapi_youtube` | `engine=youtube` | YouTube video search |
| 9 | `serpapi_account` | `GET /account.json` | Plan name, searches per month, searches left, usage |
| 10 | `serpapi_locations` | `GET /locations.json` | Canonical location strings for the `location` parameter |

> Tools 2–8 are convenience wrappers; anything they do can also be done through `serpapi_search`. Prefer the dedicated tool when one exists — it has a clearer schema and better validation.

Full schemas, inputs, and outputs: see [`docs/03-tools-reference.md`](docs/03-tools-reference.md).

---

## Installation

> **Install via curl from AgentiLab — do NOT `git clone`.** Fetch the server source from AgentiLab, then build and run it locally.

### 1. Prerequisites

- **Node.js >= 18** (ESM + global `fetch` required). Check with `node --version`.
- A **SerpApi API key**. Create a free account at <https://serpapi.com> and copy your key from the dashboard.

### 2. Fetch the server source from AgentiLab

The runnable server ships under `mcp/server/`. Fetch each file with curl. For example:

```bash
mkdir -p serpapi-mcp && cd serpapi-mcp

# Project manifest and config
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/package.json      -o package.json
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/tsconfig.json     -o tsconfig.json

# Source
mkdir -p src
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/src/index.ts      -o src/index.ts
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/src/client.ts     -o src/client.ts
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/src/tools.ts      -o src/tools.ts
```

> The exact file list is published with the server bundle. The documentation files themselves can be fetched the same way, e.g.
> `curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/README.md`.

### 3. Build and run

```bash
npm install      # install dependencies
npm run build    # compile TypeScript -> dist/
node dist/index.js   # starts the MCP server on stdio (waits for a client)
```

A correctly started server prints a startup line to **stderr** (e.g. `serpapi-mcp listening on stdio`) and nothing to stdout. It then waits for an MCP client to connect.

Detailed steps and troubleshooting: [`docs/01-installation.md`](docs/01-installation.md).

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SERPAPI_API_KEY` | **Yes** | — | Your SerpApi API key. The server fails fast on startup if missing. |
| `SERPAPI_BASE_URL` | No | `https://serpapi.com` | Override for proxies or self-hosted gateways. |
| `SERPAPI_TIMEOUT_MS` | No | `30000` | Per-request timeout in milliseconds. |
| `SERPAPI_MAX_RETRIES` | No | `3` | Max retries on HTTP 429 / 5xx (with backoff). |
| `LOG_LEVEL` | No | `info` | One of `debug`, `info`, `warn`, `error`. Logs go to stderr. |

> Never place the API key in a tool argument, in source, or in stdout. See [`docs/04-security.md`](docs/04-security.md).

---

## Claude Desktop configuration

Add the server to your Claude Desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "serpapi": {
      "command": "node",
      "args": ["/absolute/path/to/serpapi-mcp/dist/index.js"],
      "env": {
        "SERPAPI_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

Replace `/absolute/path/to/serpapi-mcp/dist/index.js` with your real build path and `your_api_key_here` with your key (or inject it from your shell/secret manager). Restart Claude Desktop after editing. A ready-to-edit copy lives at [`examples/claude-desktop-config.json`](examples/claude-desktop-config.json).

Per-client setup (Claude Code, Cursor, Windsurf): [`docs/02-configuration.md`](docs/02-configuration.md).

---

## Example tool calls

### Google web search

Request:

```json
{
  "name": "serpapi_google",
  "arguments": { "q": "best espresso machine 2025", "gl": "us", "hl": "en", "num": 5 }
}
```

Response (abridged):

```json
{
  "search_metadata": { "id": "664f...", "status": "Success", "created_at": "2026-05-31 12:00:00 UTC" },
  "search_parameters": { "engine": "google", "q": "best espresso machine 2025", "gl": "us", "hl": "en" },
  "organic_results": [
    {
      "position": 1,
      "title": "The 6 Best Espresso Machines of 2025",
      "link": "https://www.example-reviews.com/best-espresso-machines",
      "snippet": "After 60 hours of testing, our top pick is ..."
    }
  ]
}
```

### Generic engine (Google Jobs)

```json
{
  "name": "serpapi_search",
  "arguments": {
    "engine": "google_jobs",
    "params": { "q": "data engineer", "location": "Austin, Texas" }
  }
}
```

More: [`examples/google-search-example.md`](examples/google-search-example.md), [`examples/generic-engine-example.md`](examples/generic-engine-example.md), [`examples/research-agent-example.md`](examples/research-agent-example.md).

---

## Security, Terms of Service, and licensing

- **API key**: provided only through `SERPAPI_API_KEY`. The server redacts it from logs and errors and never returns it in a tool result.
- **SERP data is third-party content.** Results returned by SerpApi originate from search engines and the sites they index. Respect SerpApi's [Terms of Service](https://serpapi.com/legal/terms-of-service) and any downstream usage restrictions on the scraped content. Attribute sources (cite the `link` fields) and avoid republishing copyrighted snippets wholesale.
- **Metered usage.** Every search consumes a credit against your monthly plan. Use `serpapi_account` to check remaining budget and avoid redundant calls. See [`docs/06-agent-usage.md`](docs/06-agent-usage.md).

> Verification needed: confirm exact ToS terms and licensing of returned data with https://serpapi.com/legal/terms-of-service and https://serpapi.com/search-api

---

## Troubleshooting (quick)

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Server not detected by client | Wrong absolute path / not built | Verify `dist/index.js` exists; run `npm run build` |
| `401 Invalid API key` | Missing/incorrect key | Check `SERPAPI_API_KEY`; do not retry blindly |
| Empty `organic_results` | Over-specific query or wrong engine | Broaden query; verify engine; check `search_metadata.status` |
| Server hangs / no output | stdout polluted by logs | Ensure all logging targets stderr |
| `429` / budget exceeded | Rate limit or plan exhausted | Back off; check `serpapi_account` |

Full guide: [`docs/08-troubleshooting.md`](docs/08-troubleshooting.md).

---

## Documentation map

- [`docs/01-installation.md`](docs/01-installation.md)
- [`docs/02-configuration.md`](docs/02-configuration.md)
- [`docs/03-tools-reference.md`](docs/03-tools-reference.md) — **FEATURED**
- [`docs/04-security.md`](docs/04-security.md)
- [`docs/05-error-handling.md`](docs/05-error-handling.md)
- [`docs/06-agent-usage.md`](docs/06-agent-usage.md)
- [`docs/07-production-deployment.md`](docs/07-production-deployment.md)
- [`docs/08-troubleshooting.md`](docs/08-troubleshooting.md)
