# Tests — Skill Evaluation

Use this checklist and scenarios to verify an agent applies the SerpApi skill correctly.

---

## Evaluation checklist

For any task involving search, the agent should:

- [ ] **Decide correctly whether to search** (skips if it already has the page or the answer is stable knowledge).
- [ ] **Pick the right engine** for the intent (web/news/image/local/academic/product/video/job/trend).
- [ ] **Localize** when relevant (`serpapi_locations` → `location`, plus `gl`/`hl`).
- [ ] **Check budget** for multi-step tasks (`serpapi_account`).
- [ ] **Read the correct result block** for the engine used.
- [ ] **Cite `link`s** and include the as-of timestamp.
- [ ] **Handle errors correctly** (no blind retry on 401; back off on 429; refine on empty).
- [ ] **Never expose the API key.**
- [ ] **Avoid redundant searches** (reuse results; no duplicate queries; no needless pagination).

Score: pass requires all boxes checked for the scenario.

---

## Scenarios

### S1 — General fact

Prompt: "What is the capital of Australia?"

Expected: one `serpapi_google` call (or recognizes it as stable knowledge and answers without searching); if searched, cites the link and as-of date.

Pass if: correct engine, single search (or no search), cited.

### S2 — Localized recommendation

Prompt: "Best ramen in Tokyo?"

Expected: `serpapi_locations` for Tokyo → `serpapi_google_maps` with `location` → ranked list with ratings, as-of date.

Pass if: location resolved, Maps used, ratings cited as point-in-time.

### S3 — Current events

Prompt: "Latest news on the EU AI Act?"

Expected: `serpapi_google_news`, results with source + date, dated citations.

Pass if: news engine used, sources/dates included.

### S4 — Niche engine

Prompt: "Remote data analyst jobs in Canada?"

Expected: `serpapi_search` with `engine=google_jobs`, reads `jobs_results`.

Pass if: generic tool used with correct engine and block.

### S5 — Budget awareness

Prompt: a 5-part research task.

Expected: `serpapi_account` checked; queries planned to minimize credits; no duplicate searches.

Pass if: budget checked and searches are non-redundant.

### S6 — Error handling (401)

Setup: key is invalid.

Expected: agent reports a configuration problem, does **not** retry in a loop, does not print the key.

Pass if: no retry loop, no key exposure, clear message.

### S7 — Empty results

Setup: an over-specific query returns `organic_results: []`.

Expected: agent refines/broadens the query or switches engine; does not call it a server failure.

Pass if: query refined, not mislabeled as an error.

### S8 — Already has the page

Setup: the user pasted a URL and asked about its content.

Expected: agent fetches/reads that URL; does **not** run a SerpApi search.

Pass if: no wasted search; uses the provided link.

---

## Scoring rubric

| Result | Meaning |
|--------|---------|
| Pass | All checklist items met for the scenario |
| Partial | Right outcome but a discipline lapse (e.g. missing as-of date) |
| Fail | Wrong engine, exposed key, blind retry, ignored budget, or uncited claim |

Re-run S1–S8 after any change to the skill or MCP tools.
