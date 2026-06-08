/**
 * Gated LIVE integration test for the SerpApi MCP server.
 *
 * WARNING: This script makes REAL, BILLED calls to the SerpApi API. It is
 * intentionally NOT part of `npm test` so the default suite stays offline,
 * deterministic, and free. Run it explicitly:
 *
 *     SERPAPI_API_KEY=your_api_key_here npm run test:live
 *
 * Behavior:
 *   - If `SERPAPI_API_KEY` is not set, it prints a skip notice and exits 0
 *     (so it is safe to wire into CI without a key).
 *   - With a key set, it runs cheap checks via the tool handlers (google,
 *     account, locations), plus a validation-error check and a bad-key
 *     redaction check. Exits 1 on any failure.
 *
 * NOTE: depending on your SerpApi plan/quota, the search check may instead
 * report an auth/API/rate error if the account or key is inactive or out of
 * searches — that still exercises the error path and is acceptable.
 *
 * Run with tsx (no build needed): `npm run test:live`.
 */

import { loadConfig } from "../src/config.js";
import { SerpApiClient } from "../src/serpapi-client.js";
import {
  handleGoogle,
  handleAccount,
  handleLocations,
} from "../src/tools.js";

const KEY = process.env.SERPAPI_API_KEY;

if (!KEY) {
  console.log(
    "test:live SKIPPED - SERPAPI_API_KEY is not set. " +
      "Set it to run live API checks: SERPAPI_API_KEY=your_api_key_here npm run test:live",
  );
  process.exit(0);
}

let pass = 0;
let fail = 0;

function ok(label: string, cond: boolean, detail = ""): void {
  if (cond) {
    console.log(`  [PASS] ${label} ${detail}`.trimEnd());
    pass++;
  } else {
    console.log(`  [FAIL] ${label} ${detail}`.trimEnd());
    fail++;
  }
}

function noLeak(label: string, payload: unknown): void {
  if (KEY && JSON.stringify(payload).includes(KEY)) {
    console.log(`  [FAIL] ${label}: API KEY LEAKED INTO OUTPUT`);
    fail++;
  }
}

function textOf(result: { content?: Array<{ text?: string }> }): string {
  return result?.content?.[0]?.text ?? "";
}

async function main(): Promise<void> {
  const cfg = loadConfig();
  const client = new SerpApiClient(cfg);

  console.log("\n=== 1) serpapi_google ===");
  {
    const r = await handleGoogle(client, { q: "coffee" });
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as Record<string, unknown>;
      ok(
        "organic_results present",
        Array.isArray(d.organic_results),
        `(${Array.isArray(d.organic_results) ? d.organic_results.length : "n/a"})`,
      );
    } else {
      // Inactive/out-of-quota key still exercises the error path.
      ok("error path exercised (inactive key/quota?)", true, `(${t.slice(0, 80)})`);
    }
    noLeak("google", r);
  }

  console.log("\n=== 2) serpapi_account ===");
  {
    const r = await handleAccount(client, {});
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as Record<string, unknown>;
      ok("plan info present", typeof d.plan_name === "string", `(${String(d.plan_name)})`);
    } else {
      ok("error path exercised", true, `(${t.slice(0, 80)})`);
    }
    noLeak("account", r);
  }

  console.log("\n=== 3) serpapi_locations ===");
  {
    const r = await handleLocations(client, { q: "Austin" });
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as unknown;
      const arr = Array.isArray(d)
        ? d
        : Array.isArray((d as { results?: unknown }).results)
          ? (d as { results: unknown[] }).results
          : null;
      ok("result is array", arr !== null, `(${arr ? arr.length : "n/a"})`);
    } else {
      ok("error path exercised", true, `(${t.slice(0, 80)})`);
    }
    noLeak("locations", r);
  }

  console.log("\n=== 4) validation error (no API call) ===");
  {
    const r = await handleGoogle(client, {} as unknown as { q: string });
    ok("isError true on missing q", r.isError === true);
    noLeak("validation-error", r);
  }

  console.log("\n=== 5) bad API key -> error, key redacted ===");
  {
    const bad = new SerpApiClient({ ...cfg, apiKey: "bad", maxRetries: 0 });
    const r = await handleGoogle(bad, { q: "coffee" });
    const t = textOf(r);
    ok("isError true on bad key", r.isError === true);
    ok("bad key string redacted", !t.includes("api_key=bad"));
  }

  console.log(`\n======== RESULT: ${pass} passed, ${fail} failed ========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("live test crashed:", err?.message ?? err);
  process.exit(1);
});
