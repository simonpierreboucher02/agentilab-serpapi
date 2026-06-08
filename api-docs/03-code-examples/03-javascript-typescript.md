# JavaScript / TypeScript examples

## Install

```bash
npm install serpapi          # official SDK
```

---

## Official `serpapi` SDK

```javascript
import { getJson } from "serpapi";

const results = await getJson({
  engine: "google",
  q: "edge computing",
  location: "Austin, Texas, United States",
  gl: "us",
  hl: "en",
  api_key: process.env.SERPAPI_API_KEY,
});

for (const r of results.organic_results ?? []) {
  console.log(r.position, r.title, r.link);
}
```

### Account + locations helpers

```javascript
import { getAccount, getLocations } from "serpapi";

const account = await getAccount({ api_key: process.env.SERPAPI_API_KEY });
console.log(account.total_searches_left);

const locations = await getLocations({ q: "austin", limit: 3 });
console.log(locations[0].canonical_name);
```

> Verification needed: confirm the exact SDK function names/signatures at <https://serpapi.com/integrations/javascript>.

---

## Typed `fetch` wrapper (no SDK)

```typescript
// serpapi.ts
export interface OrganicResult {
  position: number;
  title: string;
  link: string;
  displayed_link?: string;
  snippet?: string;
  source?: string;
}

export interface SearchMetadata {
  id: string;
  status: "Success" | "Processing" | "Error";
  total_time_taken?: number;
}

export interface SearchResponse {
  search_metadata: SearchMetadata;
  search_parameters: Record<string, string>;
  organic_results?: OrganicResult[];
  news_results?: unknown[];
  error?: string;
  [key: string]: unknown;
}

export class SerpApiError extends Error {}

export async function serpapiSearch(
  params: Record<string, string | number | boolean>,
  opts: { timeoutMs?: number; retries?: number } = {}
): Promise<SearchResponse> {
  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) throw new SerpApiError("SERPAPI_API_KEY is not set");

  const { timeoutMs = 30_000, retries = 3 } = opts;
  const url = new URL("https://serpapi.com/search.json");
  for (const [k, v] of Object.entries({ ...params, api_key: apiKey })) {
    url.searchParams.set(k, String(v));
  }

  let lastErr: unknown;
  for (let attempt = 0; attempt < retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (res.status === 401) throw new SerpApiError("Invalid API key (401)");
      if (res.status === 429 || res.status >= 500) {
        await sleep(2 ** attempt * 500);
        continue;
      }

      const data = (await res.json()) as SearchResponse;
      if (data.error) throw new SerpApiError(data.error);
      if (data.search_metadata?.status === "Error") {
        throw new SerpApiError("Search status: Error");
      }
      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof SerpApiError) throw err;
      lastErr = err; // network/abort -> retry
      await sleep(2 ** attempt * 500);
    }
  }
  throw new SerpApiError(`Exhausted retries: ${String(lastErr)}`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
```

### Usage

```typescript
import { serpapiSearch } from "./serpapi";

const data = await serpapiSearch({ engine: "google", q: "typescript generics", gl: "us", hl: "en" });
for (const r of data.organic_results ?? []) {
  console.log(r.position, r.title, r.link);
}
```

---

## CommonJS variant

```javascript
const { getJson } = require("serpapi");

(async () => {
  const data = await getJson({
    engine: "google",
    q: "node.js streams",
    api_key: process.env.SERPAPI_API_KEY,
  });
  console.log(data.organic_results?.length);
})();
```

## See also

- [Node/Express backend proxy](./04-node-express-backend.md)
- [OpenAI / Anthropic tools](../04-agent-integrations/02-openai-and-anthropic-tools.md)
