# SerpApi

> **SerpApi** is a real-time API that scrapes search engine results pages (SERPs) and returns them as clean, structured JSON — handling proxies, CAPTCHAs, browser rendering, and parsing for you.

This is the AgentiLab API documentation set for integrating **SerpApi** into AI applications, research agents, and automated data pipelines.

---

## What is SerpApi?

SerpApi lets you query dozens of search engines (Google, Bing, DuckDuckGo, YouTube, Google Maps, Google Scholar, and 45+ others) through a single, uniform HTTP API. Instead of building and maintaining your own scraping infrastructure, you send one GET request and receive parsed JSON — `organic_results`, `news_results`, `knowledge_graph`, `local_results`, and more.

| Property        | Value                                                        |
|-----------------|-------------------------------------------------------------|
| Base URL        | `https://serpapi.com`                                        |
| Main endpoint   | `GET /search.json?engine=<engine>&q=<query>&api_key=...`    |
| Protocol        | HTTPS, all requests are `GET`                               |
| Output          | JSON (default `.json`) or HTML (`/search?output=html`)      |
| Auth            | `api_key` query parameter                                   |
| Pricing model   | Metered by number of searches per month                    |
| Dashboard       | <https://serpapi.com/dashboard>                            |
| API docs        | <https://serpapi.com/search-api>                           |

---

## Authentication

Every request requires your private API key, passed as the `api_key` query parameter. Get it from the [dashboard](https://serpapi.com/dashboard).

> **Never** hardcode the key or expose it in client-side code. Use environment variables (`SERPAPI_API_KEY`) and a backend proxy. See [02-security-and-keys](./05-production-patterns/02-security-and-keys.md).

```bash
export SERPAPI_API_KEY="YOUR_API_KEY"
```

---

## Quickstart

### curl

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=coffee shops in austin" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

### Python (official `serpapi` SDK)

```bash
pip install serpapi
```

```python
import os
import serpapi

client = serpapi.Client(api_key=os.environ["SERPAPI_API_KEY"])
results = client.search(
    engine="google",
    q="coffee shops in austin",
    location="Austin, Texas, United States",
    hl="en",
    gl="us",
)

for r in results["organic_results"]:
    print(r["position"], r["title"], r["link"])
```

### JavaScript (official `serpapi` SDK)

```bash
npm install serpapi
```

```javascript
import { getJson } from "serpapi";

const results = await getJson({
  engine: "google",
  q: "coffee shops in austin",
  api_key: process.env.SERPAPI_API_KEY,
});

for (const r of results.organic_results) {
  console.log(r.position, r.title, r.link);
}
```

---

## The "engines" concept

SerpApi is organized around **engines**. The `engine` parameter selects which search source to scrape, and that choice determines which result blocks come back.

| Engine value      | Source              | Primary result block |
|-------------------|---------------------|----------------------|
| `google`          | Google Search       | `organic_results`    |
| `google_news`     | Google News         | `news_results`       |
| `google_images`   | Google Images       | `images_results`     |
| `google_maps`     | Google Maps         | `local_results`      |
| `google_scholar`  | Google Scholar      | `organic_results`    |
| `google_shopping` | Google Shopping     | `shopping_results`   |
| `bing`            | Bing                | `organic_results`    |
| `duckduckgo`      | DuckDuckGo          | `organic_results`    |
| `youtube`         | YouTube             | `video_results`      |
| `walmart`         | Walmart             | `organic_results`    |
| `ebay`            | eBay                | `organic_results`    |

See the full [engines catalog](./00-overview/03-engines-catalog.md) (45+ engines).

---

## Account & usage

Check your plan and remaining searches at any time:

```bash
curl "https://serpapi.com/account.json?api_key=$SERPAPI_API_KEY"
```

```json
{
  "account_status": "Active",
  "plan_name": "Developer",
  "searches_per_month": 5000,
  "plan_searches_left": 4831,
  "total_searches_left": 4831,
  "this_month_usage": 169
}
```

See [03-account-and-locations](./02-api-reference/03-account-and-locations.md).

---

## Documentation map

| Section | Contents |
|---------|----------|
| [00-overview](./00-overview/) | What SerpApi is, use cases, engines catalog |
| [01-getting-started](./01-getting-started/) | Account, auth, first request, env vars |
| [02-api-reference](./02-api-reference/) | Search endpoint, engines, account/locations, pagination/async, errors |
| [03-code-examples](./03-code-examples/) | curl, Python, JS/TS, Node/Express backend |
| [04-agent-integrations](./04-agent-integrations/) | LLM search tool, OpenAI/Anthropic tools, MCP & RAG |
| [05-production-patterns](./05-production-patterns/) | Caching/cost, security/keys |
| [06-recipes](./06-recipes/) | Web research, rank tracking, news monitor, local scrape |
| [07-reference](./07-reference/) | Glossary, FAQ, troubleshooting, links |

---

## Links

- API documentation: <https://serpapi.com/search-api>
- Dashboard: <https://serpapi.com/dashboard>
- Python SDK: `pip install serpapi`
- JS SDK: `npm install serpapi`

> Verification needed: confirm the current engine list and parameters with <https://serpapi.com/search-api>.
