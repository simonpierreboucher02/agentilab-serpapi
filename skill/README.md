# SerpApi Skill — README

## What this skill is

This skill is the **playbook** for using SerpApi from an agent. It tells the agent *when* to search, *which engine* to choose, *how* to localize, *how* to cite, *how* to handle errors, and *how* to respect the metered search budget and SerpApi's Terms of Service. It does not execute searches itself — the SerpApi MCP server does that.

The main entry point is [`SKILL.md`](SKILL.md) (featured), with deeper material in `reference/`, ready-to-run `recipes/`, reusable `prompts/`, and `tests/`.

---

## MCP server vs. skill

| | **MCP server** (`content/serpapi/mcp/`) | **This skill** (`content/serpapi/skill/`) |
|---|---|---|
| Nature | Executable code (Node process) | Knowledge / instructions |
| Provides | The 10 `serpapi_*` tools | Judgment on how to use them |
| Runtime | Launched by the MCP client | Loaded into the agent's context |
| Without the other | Tools with no guidance | Guidance with no tools |

Use them **together**: install the MCP server so the tools exist, and load this skill so the agent uses them well.

---

## Folder map

```
content/serpapi/skill/
├── SKILL.md                     # FEATURED — main skill (19 numbered sections)
├── README.md                    # this file
├── reference/
│   ├── engines.md               # which tool/engine= for each task
│   ├── parameters.md            # common parameters and guidance
│   ├── response-fields.md       # result fields + how to cite
│   ├── common-errors.md         # 401 / error / 429 / empty + reactions
│   └── best-practices.md        # consolidated do/don't checklist
├── recipes/
│   ├── web-search.md            # general web search
│   ├── local-search.md          # local/maps search
│   └── news-monitor.md          # news monitoring
├── prompts/
│   ├── query-planning.md        # reusable query-planning template
│   └── citation-generation.md   # reusable citation template
└── tests/
    ├── skill-evaluation.md      # eval checklist + scenarios
    └── failure-cases.md         # bad behaviors + corrected versions
```

---

## Pairing with `serpapi-mcp`

1. Install and configure the SerpApi MCP server — see `content/serpapi/mcp/README.md` and `docs/01-installation.md`.
2. Set `SERPAPI_API_KEY` in the client's `env`.
3. Load this skill so the agent applies the engine-selection, citation, budget, and error rules in `SKILL.md`.
4. The agent now searches with judgment: right engine, localized, cited, within budget.

---

## Updating

- When the MCP tools change, update `SKILL.md` section 6 and `reference/` to match `content/serpapi/mcp/docs/03-tools-reference.md`.
- When SerpApi adds/changes engines or parameters, update `reference/engines.md` and `reference/parameters.md` and re-verify against https://serpapi.com/search-api.
- Re-run the checks in `tests/skill-evaluation.md` after any change.
