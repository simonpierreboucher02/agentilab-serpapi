# 07 — Production Deployment

The SerpApi MCP server communicates over **stdio**: an MCP client launches it as a child process and exchanges JSON-RPC over stdin/stdout. This shapes how you deploy it.

---

## 1. stdio vs. containerized

| Mode | When to use | Notes |
|------|-------------|-------|
| **Local stdio** | Desktop clients (Claude Desktop, Cursor, Windsurf), single-user dev | Client spawns `node dist/index.js` directly. Simplest. |
| **Containerized stdio** | Reproducible environments, CI, server-hosted agents | The container runs the same `node dist/index.js`; the orchestrator pipes stdio. The transport is still stdio, just inside a container. |

The server is a stdio process, not an HTTP service. "Production" here means running it reliably and securely as a managed child process, not exposing a public port.

---

## 2. Dockerfile

```dockerfile
# syntax=docker/dockerfile:1
FROM node:20-slim AS build
WORKDIR /app
COPY package.json tsconfig.json ./
RUN npm install
COPY src ./src
RUN npm run build

FROM node:20-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist

# stdio server: no EXPOSE, no daemon. The MCP client drives stdin/stdout.
ENTRYPOINT ["node", "dist/index.js"]
```

Build and run, passing the key as a runtime secret (never baked into the image):

```bash
docker build -t serpapi-mcp .
docker run --rm -i -e SERPAPI_API_KEY="$SERPAPI_API_KEY" serpapi-mcp
```

The `-i` flag keeps stdin open so the MCP client can speak to the server. Configure your client to use `docker run ... serpapi-mcp` as the `command`/`args` if you launch the containerized version.

---

## 3. Secrets

- Inject `SERPAPI_API_KEY` at runtime via `-e`, a secrets file, or your orchestrator's secret store (Kubernetes Secret, Docker secret, Vault).
- Do **not** put the key in the image, in `ENV` lines, or in the build context.
- Rotate keys per environment; revoke and reissue on suspected leak.
- See [`04-security.md`](04-security.md) for the full checklist.

---

## 4. Logging and monitoring

- All logs go to **stderr**; capture stderr (not stdout) for your log pipeline. stdout is reserved for MCP traffic.
- Set `LOG_LEVEL=info` (or `warn` in production) to limit noise; `debug` only for diagnosis.
- The API key is redacted from logs.

### Monitor the search budget

`searches_left` (from `serpapi_account`) is the key operational metric. Poll it periodically and alert when it drops below a threshold:

```bash
# Example: a sidecar/cron could call the account endpoint and emit a metric
# total_searches_left from serpapi_account drives a "searches_remaining" gauge.
```

Track also: error rate (401/429/5xx counts from logs), request latency, and timeout frequency. A rising 429 rate or falling `total_searches_left` signals you are approaching plan limits.

---

## 5. Scaling

- **Throughput** is bounded by your SerpApi plan (`searches_per_month`) and SerpApi's rate limits, not by CPU. Scaling more server instances does not raise your search quota.
- Run one server instance per MCP client session; stdio is inherently 1:1 between client and process.
- For high-volume background agents, centralize search-budget accounting so multiple agents do not collectively exhaust the plan, and add caching of recent identical queries to cut redundant credits.
- Tune `SERPAPI_MAX_RETRIES` and `SERPAPI_TIMEOUT_MS` for your workload (see [`02-configuration.md`](02-configuration.md)).

> Verification needed: confirm current per-key rate limits and plan quotas with https://serpapi.com/

Next: [`08-troubleshooting.md`](08-troubleshooting.md).
