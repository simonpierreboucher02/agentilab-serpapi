# Environment variables

Keep your API key out of source code. The standard convention used throughout these docs is the `SERPAPI_API_KEY` environment variable.

---

## Setting it in the shell

```bash
export SERPAPI_API_KEY="YOUR_API_KEY"
# verify (do not paste the real value into logs/chats)
echo "${SERPAPI_API_KEY:0:4}..."
```

---

## Using a `.env` file

Create a `.env` file at your project root:

```dotenv
# .env
SERPAPI_API_KEY=YOUR_API_KEY
```

### `.env.example` (commit this, not `.env`)

```dotenv
# .env.example  -- copy to .env and fill in
SERPAPI_API_KEY=
```

### `.gitignore` (make sure `.env` is ignored)

```gitignore
# secrets
.env
.env.local
*.env
```

---

## Loading it

### Python (`python-dotenv`)

```bash
pip install python-dotenv
```

```python
import os
from dotenv import load_dotenv

load_dotenv()  # reads .env into os.environ
api_key = os.environ["SERPAPI_API_KEY"]
```

### Node.js (`dotenv`)

```bash
npm install dotenv
```

```javascript
import "dotenv/config";

const apiKey = process.env.SERPAPI_API_KEY;
if (!apiKey) throw new Error("SERPAPI_API_KEY is not set");
```

> Node 20.6+ also supports `node --env-file=.env app.js` without the `dotenv` package.

---

## Fail fast if missing

Validate at startup so misconfiguration surfaces immediately rather than as a confusing 401.

```python
import os
api_key = os.environ.get("SERPAPI_API_KEY")
if not api_key:
    raise SystemExit("Set SERPAPI_API_KEY (see .env.example)")
```

---

## Production

In production, prefer a secret manager over `.env` files:

| Platform        | Mechanism                          |
|-----------------|------------------------------------|
| AWS             | Secrets Manager / SSM Parameter Store |
| GCP             | Secret Manager                     |
| Azure           | Key Vault                          |
| Docker / k8s    | Secrets, not image layers          |
| Vercel/Netlify  | Project environment variables      |

See [security-and-keys](../05-production-patterns/02-security-and-keys.md).
