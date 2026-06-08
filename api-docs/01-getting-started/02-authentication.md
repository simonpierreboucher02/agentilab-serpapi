# Authentication

SerpApi uses a single secret, your **API key**, passed as the `api_key` query parameter on every request. There are no OAuth flows or headers to manage.

| Item        | Value                          |
|-------------|--------------------------------|
| Mechanism   | `api_key` query parameter      |
| Location    | URL query string               |
| Transport   | HTTPS only                     |
| Where to get| <https://serpapi.com/dashboard> |

---

## Examples

### curl

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=hello world" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

### Python (SDK)

```python
import os, serpapi

client = serpapi.Client(api_key=os.environ["SERPAPI_API_KEY"])
results = client.search(engine="google", q="hello world")
```

### Python (raw requests)

```python
import os, requests

resp = requests.get("https://serpapi.com/search.json", params={
    "engine": "google",
    "q": "hello world",
    "api_key": os.environ["SERPAPI_API_KEY"],
}, timeout=30)
resp.raise_for_status()
data = resp.json()
```

### JavaScript (SDK)

```javascript
import { getJson } from "serpapi";

const results = await getJson({
  engine: "google",
  q: "hello world",
  api_key: process.env.SERPAPI_API_KEY,
});
```

### JavaScript (fetch)

```javascript
const url = new URL("https://serpapi.com/search.json");
url.searchParams.set("engine", "google");
url.searchParams.set("q", "hello world");
url.searchParams.set("api_key", process.env.SERPAPI_API_KEY);

const res = await fetch(url);
const data = await res.json();
```

---

## Invalid key (401)

If the key is missing, wrong, or revoked, SerpApi returns HTTP `401` with:

```json
{
  "error": "Invalid API key. Your API key should be here: https://serpapi.com/manage-api-key"
}
```

Always check for an `error` field before reading results. See [errors-and-rate-limits](../02-api-reference/05-errors-and-rate-limits.md).

---

## Never expose the key client-side

Because the key travels in the URL query string, **do not** put it in browser JavaScript, mobile apps, or any code a user can inspect. Instead:

```mermaid
flowchart LR
    B[Browser / App] -->|GET /api/search| P[Your backend]
    P -->|api_key server-side| S[(SerpApi)]
    S --> P --> B
```

Route requests through a backend proxy that injects the key from a server-side environment variable. See [Node/Express backend](../03-code-examples/04-node-express-backend.md) and [security-and-keys](../05-production-patterns/02-security-and-keys.md).

## Next

- [Your first request](./03-first-request.md)
- [Environment variables](./04-environment-variables.md)
