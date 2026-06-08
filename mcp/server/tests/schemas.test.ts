import { describe, expect, it } from "vitest";

import { searchInputSchema } from "../src/schemas/search.schema.js";
import { googleInputSchema } from "../src/schemas/google.schema.js";
import { googleMapsInputSchema } from "../src/schemas/google-maps.schema.js";
import { youtubeInputSchema } from "../src/schemas/youtube.schema.js";
import { locationsInputSchema } from "../src/schemas/locations.schema.js";
import { accountInputSchema } from "../src/schemas/account.schema.js";

describe("searchInputSchema", () => {
  it("accepts a minimal valid input with engine only", () => {
    const parsed = searchInputSchema.parse({ engine: "google" });
    expect(parsed.engine).toBe("google");
  });

  it("accepts engine plus params", () => {
    const parsed = searchInputSchema.parse({
      engine: "google_news",
      params: { q: "ai", num: 10, no_cache: true },
    });
    expect(parsed.params?.q).toBe("ai");
    expect(parsed.params?.num).toBe(10);
  });

  it("fails when required engine is missing", () => {
    expect(searchInputSchema.safeParse({}).success).toBe(false);
  });

  it("rejects an invalid engine slug", () => {
    expect(searchInputSchema.safeParse({ engine: "Google Search!" }).success).toBe(
      false,
    );
  });
});

describe("googleInputSchema", () => {
  it("accepts a minimal valid query", () => {
    const parsed = googleInputSchema.parse({ q: "coffee" });
    expect(parsed.q).toBe("coffee");
  });

  it("normalizes gl/hl to lowercase", () => {
    const parsed = googleInputSchema.parse({ q: "coffee", gl: "US", hl: "EN" });
    expect(parsed.gl).toBe("us");
    expect(parsed.hl).toBe("en");
  });

  it("fails when required q is missing", () => {
    expect(googleInputSchema.safeParse({}).success).toBe(false);
  });

  it("rejects a non-integer num", () => {
    expect(googleInputSchema.safeParse({ q: "x", num: 2.5 }).success).toBe(false);
  });

  it("rejects num above 100", () => {
    expect(googleInputSchema.safeParse({ q: "x", num: 200 }).success).toBe(false);
  });

  it("rejects an invalid device", () => {
    expect(
      googleInputSchema.safeParse({ q: "x", device: "watch" }).success,
    ).toBe(false);
  });
});

describe("googleMapsInputSchema", () => {
  it("accepts q with a valid ll string", () => {
    const parsed = googleMapsInputSchema.parse({
      q: "coffee",
      ll: "@40.7455096,-74.0083012,14z",
    });
    expect(parsed.ll).toBe("@40.7455096,-74.0083012,14z");
  });

  it("rejects a malformed ll string", () => {
    expect(
      googleMapsInputSchema.safeParse({ q: "coffee", ll: "40.7,-74" }).success,
    ).toBe(false);
  });

  it("accepts type place", () => {
    expect(
      googleMapsInputSchema.safeParse({ q: "coffee", type: "place" }).success,
    ).toBe(true);
  });

  it("fails when q is missing", () => {
    expect(googleMapsInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("youtubeInputSchema", () => {
  it("accepts a search_query", () => {
    const parsed = youtubeInputSchema.parse({ search_query: "lofi" });
    expect(parsed.search_query).toBe("lofi");
  });

  it("fails when search_query is missing", () => {
    expect(youtubeInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("locationsInputSchema", () => {
  it("defaults limit to 10", () => {
    const parsed = locationsInputSchema.parse({ q: "Austin" });
    expect(parsed.limit).toBe(10);
  });

  it("accepts an empty object (q optional)", () => {
    expect(locationsInputSchema.safeParse({}).success).toBe(true);
  });

  it("rejects a limit above 100", () => {
    expect(locationsInputSchema.safeParse({ limit: 500 }).success).toBe(false);
  });
});

describe("accountInputSchema", () => {
  it("accepts an empty object", () => {
    expect(accountInputSchema.safeParse({}).success).toBe(true);
  });
});
