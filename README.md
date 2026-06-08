<div align="center">

# SerpApi

### Real-time search engine results API. Scrape Google and 45+ other engines (News, Images, Maps, Shopping, Scholar, Jobs, Trends, Bing, DuckDuckGo, YouTube, Walmart, eBay, and more) as structured JSON in a single GET request.

![Provider](https://img.shields.io/badge/provider-SerpApi-6E56CF)
![Docs](https://img.shields.io/badge/docs-30_pages-blue)
![MCP tools](https://img.shields.io/badge/MCP_tools-10-22C55E)
![Skill](https://img.shields.io/badge/skill-3_recipes-F97316)
![API docs](https://img.shields.io/badge/API-✓-success)
![MCP server](https://img.shields.io/badge/MCP-✓-success)
![Agent skill](https://img.shields.io/badge/Skill-✓-success)

</div>

---

> **Author:** [Simon-Pierre Boucher](https://github.com/simonpierreboucher02) · spbou4@icloud.com
> Part of the **[AgentiLab](https://www.agentilab.ai)** provider knowledge base.

**Categories:** Web Search · Data Extraction · Developer Tools

**Tags:** `search` `serp` `google` `scraping` `news` `maps` `shopping` `scholar` `agents`

This repository bundles everything an AI agent (or a developer) needs to use the
**SerpApi** API: human-readable **documentation**, a ready-to-run **MCP server**, and a
packaged **agent skill**.

## 📊 At a glance

| Asset | Contents |
|-------|----------|
| 📚 **API docs** | 30 markdown pages |
| 🔌 **MCP server** | 10 tools · 37 TypeScript files |
| 🧠 **Agent skill** | 3 recipes · 2 prompts |
| 🗂️ **Total files** | 97 |
| 🔑 **Env vars** | `SERPAPI_API_KEY` |
| 🛡️ **Auth** | API key — api_key query parameter |
| 💳 **Pricing** | Subscription plans metered by searches/month |

## 📦 What's inside

### 📚 `api-docs/` — Documentation
Structured, example-rich docs covering overview, getting started, the full API
reference, code examples, agent integrations, production patterns and recipes.
Start at [`api-docs/README.md`](api-docs/README.md).

### 🔌 `mcp/` — Model Context Protocol server
A typed MCP server exposing SerpApi as agent tools:

`serpapi_search` · `serpapi_google` · `serpapi_google_news` · `serpapi_google_images` · `serpapi_google_maps` · `serpapi_google_scholar` · `serpapi_google_shopping` · `serpapi_youtube` · `serpapi_account` · `serpapi_locations`

Install, configuration and a tools reference live in
[`mcp/README.md`](mcp/README.md) and [`mcp/docs/`](mcp/docs).
Drop-in client config: [`mcp/examples/claude-desktop-config.json`](mcp/examples/claude-desktop-config.json).

### 🧠 `skill/` — Agent skill
A portable skill (recipes, prompts, reference and evaluation tests) that teaches
an agent how to use SerpApi effectively. See [`skill/SKILL.md`](skill/SKILL.md).

## 🚀 Quick start (MCP server)

```bash
cd mcp/server
npm install
cp .env.example .env        # set SERPAPI_API_KEY
npm run build && npm start
```

Then point any MCP client (e.g. Claude Desktop) at the server using the example config.

## 🔗 Links

- 🌐 Website: https://serpapi.com
- 📖 Official docs: https://serpapi.com/search-api
- 🧪 AgentiLab: https://www.agentilab.ai

## 👤 Author

**Simon-Pierre Boucher**
GitHub: [@simonpierreboucher02](https://github.com/simonpierreboucher02) · Email: spbou4@icloud.com
