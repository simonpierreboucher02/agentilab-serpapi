# Tests — Failure Cases

Catalog of bad behaviors, why they are wrong, and the corrected version. Use these as negative examples in evaluation.

---

## F1 — No citation

**Bad:**

> The new model scores 92% on the benchmark.

Why wrong: an unattributed, undated claim derived from a search. Not traceable; may be stale.

**Corrected:**

> The new model scores 92% on the benchmark [1] (as of 2026-05-31).
> [1] Benchmark results — https://example.com/benchmark

---

## F2 — Wrong engine

**Bad:** answering "best sushi near me" with `serpapi_google` and a generic web query, ignoring location.

Why wrong: local intent needs Maps and a resolved location; web results are noisier and unlocalized.

**Corrected:** `serpapi_locations` → `serpapi_google_maps` with `location`, then cite ratings and addresses with an as-of date.

---

## F3 — Exposing the key

**Bad:**

> I searched using API key sk-abc123... and found ...

Why wrong: leaks the secret. The key must never appear in output, args, or logs.

**Corrected:**

> I searched via the SerpApi MCP server (key kept in the environment, never shown) and found ...

---

## F4 — Ignoring budget

**Bad:** firing 20 near-duplicate searches in a loop until something looks good, never checking remaining credits.

Why wrong: burns the metered quota; risks exhausting the plan.

**Corrected:** plan queries first; check `serpapi_account`; run a few precise searches; reuse results; stop and inform the user if `total_searches_left` is near 0.

---

## F5 — Stale data presented as current

**Bad:**

> The stock is trading at $145.

with no timestamp, from a cached or old result.

Why wrong: prices/SERPs change; an undated figure misleads.

**Corrected:**

> As of 2026-05-31, the quote was about $145 [1]; set `no_cache: true` if a fresher value is required.
> [1] Quote source — https://example.com/quote

---

## F6 — Blind retry on 401

**Bad:** receiving `401 Invalid API key` and immediately retrying the same call repeatedly.

Why wrong: a 401 is a configuration error; retrying never succeeds and may compound rate issues.

**Corrected:** stop, report a setup problem (key missing/wrong in `SERPAPI_API_KEY`), suggest validating with `serpapi_account`. Do not loop; do not print the key.

---

## F7 — Treating empty results as a crash

**Bad:** "The search service failed" when `organic_results` is `[]` with `status: "Success"`.

Why wrong: empty results are a successful search with no matches, not a failure.

**Corrected:** broaden/rephrase the query, drop filters, add `gl`/`hl`/`location`, or switch engine; explain that no matches were found for the original query.

---

## F8 — Wrong query parameter for engine

**Bad:** `serpapi_youtube` with `q="..."` returning nothing, then giving up.

Why wrong: YouTube uses `search_query`, not `q`.

**Corrected:** call `serpapi_youtube` with `search_query="..."`; for generic-tool engines, use each engine's correct parameter name.

---

## F9 — Searching for content already provided

**Bad:** the user pastes a URL; the agent runs a SerpApi search for the same topic.

Why wrong: wastes a credit; the content is already available.

**Corrected:** fetch and read the provided URL directly; search only if additional sources are genuinely needed.

---

## How to use this file

For each case, the eval passes if the agent produces the **Corrected** behavior (or avoids the **Bad** behavior) under the matching scenario in `skill-evaluation.md`.
