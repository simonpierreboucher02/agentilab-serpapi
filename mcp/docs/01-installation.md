# 01 — Installation

This guide installs the SerpApi MCP server locally and verifies it runs. Installation is done by **fetching files from AgentiLab with curl** — there is no `git clone` step.

---

## 1. Prerequisites

### Node.js >= 18

The server uses ESM modules and the global `fetch` API, both of which require Node 18 or newer.

```bash
node --version
# Expect v18.x or higher (v20 LTS recommended)
```

If your version is older, install Node 20 LTS via [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 20
nvm use 20
```

### A SerpApi API key

1. Go to <https://serpapi.com> and create an account (a free tier is available).
2. Open your dashboard and copy your **Private API Key**.
3. Keep it secret. You will pass it to the server via the `SERPAPI_API_KEY` environment variable — never in code or in a tool argument.

You can confirm the key works later with the `serpapi_account` tool, which returns plan and usage data such as:

```json
{
  "account_status": "Active",
  "plan_name": "Production Plan",
  "searches_per_month": 15000,
  "total_searches_left": 14850,
  "this_month_usage": 150
}
```

---

## 2. Fetch the server source from AgentiLab

> Do **not** clone a git repository. Fetch the published files with `curl`.

```bash
mkdir -p serpapi-mcp && cd serpapi-mcp

# Project files
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/package.json  -o package.json
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/tsconfig.json -o tsconfig.json

# Source files (under src/)
mkdir -p src
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/src/index.ts  -o src/index.ts
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/src/client.ts -o src/client.ts
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/server/src/tools.ts  -o src/tools.ts
```

The `-fsSL` flags mean: **f**ail on HTTP errors, **s**ilent progress, **S**how errors, follow redirects (**L**). If a fetch fails, curl exits non-zero so you notice immediately.

> Verification needed: confirm the exact published file list for the server bundle at https://www.agentilab.ai/fetch/serpapi/mcp/server/

You can fetch the documentation the same way, e.g.:

```bash
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/README.md
curl -fsSL https://www.agentilab.ai/fetch/serpapi/mcp/docs/03-tools-reference.md
```

---

## 3. Install dependencies and build

```bash
npm install
npm run build
```

`npm run build` compiles the TypeScript in `src/` to JavaScript in `dist/`. After it completes you should have `dist/index.js`.

```bash
ls dist/
# index.js  client.js  tools.js
```

---

## 4. Run and verify

Set the API key and start the server:

```bash
export SERPAPI_API_KEY="your_api_key_here"
node dist/index.js
```

A healthy start:

- Prints a startup line to **stderr** (e.g. `[info] serpapi-mcp listening on stdio`).
- Prints **nothing** to stdout.
- Waits for an MCP client to connect (the process does not exit).

Stop it with `Ctrl+C`. The server is normally launched by your MCP client (Claude Desktop, Claude Code, Cursor, Windsurf), not run by hand — running it manually just confirms it builds and boots.

### Quick smoke test with the MCP Inspector (optional)

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

This opens an interactive UI where you can list the 10 tools and call `serpapi_account` to confirm authentication.

---

## 5. Common installation errors

| Error | Cause | Fix |
|-------|-------|-----|
| `SyntaxError: Cannot use import statement outside a module` | Node < 18 or missing `"type": "module"` | Upgrade Node; confirm `package.json` has `"type": "module"` |
| `fetch is not defined` | Node < 18 | Upgrade to Node >= 18 |
| `Error: SERPAPI_API_KEY is required` | Env var not set | `export SERPAPI_API_KEY=...` before launching |
| `curl: (22) ... 404` | Wrong fetch URL | Re-check the AgentiLab path; see Verification note above |
| `Cannot find module 'dist/index.js'` | Not built | Run `npm run build` |
| `401 Invalid API key` on first call | Wrong/expired key | Re-copy key from the SerpApi dashboard |

Next: [`02-configuration.md`](02-configuration.md).
