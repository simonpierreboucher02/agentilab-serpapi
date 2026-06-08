import { describe, expect, it, vi } from "vitest";

import {
  handleGoogle,
  handleGoogleNews,
  handleAccount,
  handleLocations,
} from "../src/tools.js";
import type { SerpApiClient } from "../src/serpapi-client.js";

const API_KEY = "secretSerpApiKey1234567890ABCDEFGHIJKLMNOP";

const GOOGLE_RESPONSE = {
  search_metadata: { id: "x", status: "Success" },
  search_parameters: { engine: "google", q: "coffee" },
  organic_results: [
    {
      position: 1,
      title: "Coffee - Wikipedia",
      link: "https://en.wikipedia.org/wiki/Coffee",
      snippet: "Coffee is a brewed drink...",
    },
  ],
};

const NEWS_RESPONSE = {
  search_metadata: { id: "y", status: "Success" },
  news_results: [
    { title: "AI breakthrough", link: "https://example.com", source: "Example" },
  ],
};

const ACCOUNT_RESPONSE = {
  account_id: "acc_1",
  plan_name: "Developer",
  plan_searches_left: 4000,
  total_searches_left: 4000,
};

const LOCATIONS_RESPONSE = [
  {
    id: "1",
    name: "Austin, TX",
    canonical_name: "Austin,Texas,United States",
    country_code: "US",
  },
];

function mockClient(overrides: Partial<SerpApiClient> = {}): SerpApiClient {
  return {
    google: vi.fn().mockResolvedValue(GOOGLE_RESPONSE),
    googleNews: vi.fn().mockResolvedValue(NEWS_RESPONSE),
    account: vi.fn().mockResolvedValue(ACCOUNT_RESPONSE),
    locations: vi.fn().mockResolvedValue(LOCATIONS_RESPONSE),
    ...overrides,
  } as unknown as SerpApiClient;
}

describe("handleGoogle", () => {
  it("returns MCP text content on success", async () => {
    const client = mockClient();
    const result = await handleGoogle(client, { q: "coffee" });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.type).toBe("text");
    expect(result.content[0]?.text).toContain("Coffee - Wikipedia");
    expect(client.google).toHaveBeenCalledWith(
      expect.objectContaining({ q: "coffee" }),
    );
  });

  it("surfaces a validation error (isError true) for bad input and does not call the client", async () => {
    const client = mockClient();
    const result = await handleGoogle(client, {} as never);

    expect(result.isError).toBe(true);
    expect(result.content[0]?.type).toBe("text");
    expect(client.google).not.toHaveBeenCalled();
  });

  it("never includes the API key in tool output", async () => {
    const client = mockClient({
      google: vi
        .fn()
        .mockRejectedValue(new Error(`boom for api_key=${API_KEY}`)) as never,
    });

    const result = await handleGoogle(client, { q: "coffee" });
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain(API_KEY);
  });
});

describe("handleGoogleNews", () => {
  it("returns MCP text content on success", async () => {
    const client = mockClient();
    const result = await handleGoogleNews(client, { q: "ai" });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("AI breakthrough");
  });

  it("surfaces a validation error for missing q", async () => {
    const client = mockClient();
    const result = await handleGoogleNews(client, {} as never);

    expect(result.isError).toBe(true);
    expect(client.googleNews).not.toHaveBeenCalled();
  });
});

describe("handleAccount", () => {
  it("returns plan info on success with no input", async () => {
    const client = mockClient();
    const result = await handleAccount(client, {});

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("Developer");
    expect(client.account).toHaveBeenCalledTimes(1);
  });
});

describe("handleLocations", () => {
  it("returns an array of locations on success", async () => {
    const client = mockClient();
    const result = await handleLocations(client, { q: "Austin" });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("Austin,Texas,United States");
    expect(client.locations).toHaveBeenCalledWith(
      expect.objectContaining({ q: "Austin", limit: 10 }),
    );
  });
});
