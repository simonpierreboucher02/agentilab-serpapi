# Security & key management

Your SerpApi key spends real money and travels in the URL query string. Protect it accordingly.

---

## Never expose the key client-side

Because `api_key` is a query parameter, any browser/mobile request that includes it leaks the key to the end user (DevTools, proxies, logs). **Do not** call SerpApi directly from frontend code.

```mermaid
flowchart LR
    subgraph BAD[Insecure]
        FB[Browser] -->|api_key in URL| SA1[(SerpApi)]
    end
    subgraph GOOD[Secure]
        FG[Browser] -->|no key| PX[Backend proxy]
        PX -->|api_key server-side| SA2[(SerpApi)]
    end
```

Use a backend proxy that injects the key from a server-side env var. See [Node/Express backend](../03-code-examples/04-node-express-backend.md).

---

## Secret storage

| Environment      | Where to store the key |
|------------------|------------------------|
| Local dev        | `.env` file, git-ignored |
| CI               | Encrypted CI secrets    |
| AWS              | Secrets Manager / SSM Parameter Store |
| GCP              | Secret Manager          |
| Azure            | Key Vault               |
| Kubernetes       | `Secret` objects (not ConfigMaps/images) |
| Vercel / Netlify | Project environment variables |

```bash
# .gitignore
.env
.env.local
*.env
```

---

## Key hygiene

| Practice | Detail |
|----------|--------|
| Rotate periodically | Regenerate the key from the dashboard; update secrets. |
| Rotate on suspected leak | If a key appears in a commit/log, regenerate immediately. |
| Scope by environment | Separate keys for dev/staging/prod if available. |
| Don't log it | Redact `api_key` from request logs (`api_key=***`). |
| Strip from responses | The proxy must not echo `api_key` or internal SerpApi URLs. |

```python
import re
def redact(url: str) -> str:
    return re.sub(r"(api_key=)[^&]+", r"\1***", url)
```

---

## Protect the proxy itself

A proxy that anyone can call is a way for attackers to spend your quota. Add:

- Authentication (session, API token) so only your app can call it.
- Per-IP / per-user **rate limiting**.
- An **engine allowlist** and input validation (cap query length, validate params).
- Caching to absorb repeated identical requests.

See the [Express example](../03-code-examples/04-node-express-backend.md).

---

## Legal & ToS note on scraped SERP data

SerpApi returns data scraped from third-party search engines. You are responsible for how you use it.

| Consideration | Guidance |
|---------------|----------|
| Search engine & site ToS | Review applicable terms for your use case. |
| Copyright | Snippets/titles/images may be copyrighted; respect fair-use limits and attribute sources. |
| Personal data | Local/reviews data can include personal info; handle per GDPR/CCPA and similar laws. |
| Attribution | Link back to original sources, especially in user-facing AI answers. |
| Caching/retention | Don't retain more than you need; honor takedown/opt-out requests. |

> This is general guidance, not legal advice. Consult counsel for your specific use case, and review SerpApi's terms at <https://serpapi.com/legal/terms-and-conditions>.

## See also

- [Authentication](../01-getting-started/02-authentication.md)
- [Caching, cost & limits](./01-caching-cost-and-limits.md)
