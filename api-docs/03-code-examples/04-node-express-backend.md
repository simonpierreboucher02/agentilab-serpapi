# Node / Express backend proxy

A minimal, production-minded Express service that exposes `GET /api/search` to your frontend while keeping the SerpApi key server-side. It adds input validation, an in-memory cache, and rate limiting.

```mermaid
flowchart LR
    FE[Frontend] -->|GET /api/search?q=...| EX[Express proxy]
    EX -->|validate + cache + rate-limit| EX
    EX -->|api_key server-side| SA[(SerpApi)]
    SA --> EX --> FE
```

---

## `package.json`

```json
{
  "name": "serpapi-proxy",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node --env-file=.env server.js",
    "dev": "node --env-file=.env --watch server.js"
  },
  "dependencies": {
    "express": "^4.19.2",
    "express-rate-limit": "^7.4.0"
  }
}
```

> `node --env-file=.env` (Node 20.6+) loads `SERPAPI_API_KEY` without the `dotenv` package.

## `.env.example`

```dotenv
SERPAPI_API_KEY=
PORT=3000
```

---

## `server.js`

```javascript
import express from "express";
import rateLimit from "express-rate-limit";

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.SERPAPI_API_KEY;

if (!API_KEY) {
  console.error("SERPAPI_API_KEY is not set");
  process.exit(1);
}

// --- simple in-memory cache (swap for Redis in real prod) ---
const cache = new Map(); // key -> { expires, data }
const CACHE_TTL_MS = 5 * 60 * 1000;

function cacheGet(key) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.data;
  cache.delete(key);
  return null;
}
function cacheSet(key, data) {
  cache.set(key, { expires: Date.now() + CACHE_TTL_MS, data });
}

// --- rate limiting per IP ---
app.use(
  "/api/",
  rateLimit({ windowMs: 60_000, max: 30, standardHeaders: true, legacyHeaders: false })
);

// --- allowlist of engines we permit through the proxy ---
const ALLOWED_ENGINES = new Set([
  "google", "google_news", "google_images", "google_maps",
  "google_scholar", "google_shopping", "bing", "duckduckgo", "youtube",
]);

app.get("/api/search", async (req, res) => {
  const engine = String(req.query.engine || "google");
  const q = String(req.query.q || "").trim();

  // --- input validation ---
  if (!ALLOWED_ENGINES.has(engine)) {
    return res.status(400).json({ error: `Unsupported engine: ${engine}` });
  }
  if (!q || q.length > 256) {
    return res.status(400).json({ error: "q is required and must be <= 256 chars" });
  }

  const gl = String(req.query.gl || "us");
  const hl = String(req.query.hl || "en");
  const num = Math.min(parseInt(String(req.query.num || "10"), 10) || 10, 50);

  const cacheKey = JSON.stringify({ engine, q, gl, hl, num });
  const cached = cacheGet(cacheKey);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    return res.json(cached);
  }

  // --- call SerpApi with the key injected server-side ---
  const url = new URL("https://serpapi.com/search.json");
  Object.entries({ engine, q, gl, hl, num, api_key: API_KEY }).forEach(
    ([k, v]) => url.searchParams.set(k, String(v))
  );

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    const upstream = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    const data = await upstream.json();
    if (data.error) return res.status(502).json({ error: data.error });

    // return only what the frontend needs (never leak api_key / internal urls)
    const slim = {
      query: q,
      engine,
      results: (data.organic_results || []).map((r) => ({
        position: r.position,
        title: r.title,
        link: r.link,
        snippet: r.snippet,
      })),
    };
    cacheSet(cacheKey, slim);
    res.setHeader("X-Cache", "MISS");
    res.json(slim);
  } catch (err) {
    res.status(504).json({ error: "Upstream request failed or timed out" });
  }
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`serpapi-proxy on :${PORT}`));
```

---

## Run

```bash
cp .env.example .env     # then put your key in .env
npm install
npm start
```

```bash
# test it
curl "http://localhost:3000/api/search?engine=google&q=hello"
```

---

## Notes

- The proxy never returns `api_key`, `search_metadata.json_endpoint`, or other internal fields.
- Replace the in-memory cache/limiter with **Redis** for multi-instance deployments.
- Add auth (API token / session) so only your app can call the proxy.
- See [security-and-keys](../05-production-patterns/02-security-and-keys.md).
