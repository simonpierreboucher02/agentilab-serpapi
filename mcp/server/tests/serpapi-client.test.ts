import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SerpApiClient } from "../src/serpapi-client.js";
import {
  SerpApiAuthError,
  SerpApiError,
  SerpApiRateLimitError,
  SerpApiTimeoutError,
} from "../src/errors.js";

const API_KEY = "secretSerpApiKey1234567890ABCDEFGHIJKLMNOP";
const BASE_URL = "https://serpapi.com";

const CONFIG = {
  apiKey: API_KEY,
  baseUrl: BASE_URL,
  timeoutMs: 50,
  maxRetries: 2,
} as const;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const GOOGLE_RESPONSE = {
  search_metadata: {
    id: "abc123",
    status: "Success",
    json_endpoint: "https://serpapi.com/searches/abc123.json",
    created_at: "2026-01-01 00:00:00 UTC",
    processed_at: "2026-01-01 00:00:01 UTC",
    total_time_taken: 1.23,
  },
  search_parameters: { engine: "google", q: "coffee" },
  search_information: { total_results: 1000000 },
  organic_results: [
    {
      position: 1,
      title: "Coffee - Wikipedia",
      link: "https://en.wikipedia.org/wiki/Coffee",
      displayed_link: "en.wikipedia.org",
      snippet: "Coffee is a brewed drink...",
    },
  ],
};

describe("SerpApiClient", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("parses a successful search response (search_metadata.status Success)", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, GOOGLE_RESPONSE));

    const client = new SerpApiClient(CONFIG);
    const result = await client.google({ q: "coffee" });

    expect(result.search_metadata).toBeDefined();
    expect((result.search_metadata as Record<string, unknown>).status).toBe("Success");
    expect(Array.isArray(result.organic_results)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends api_key and engine as query parameters on a GET request", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, GOOGLE_RESPONSE));

    const client = new SerpApiClient(CONFIG);
    await client.google({ q: "coffee" });

    const calledUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(calledUrl).toContain("api_key=");
    expect(calledUrl).toContain("engine=google");
    expect(calledUrl).toContain("q=coffee");
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("GET");
  });

  it("maps HTTP 401 to SerpApiAuthError", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        error: "Invalid API key. Your searches will not be performed.",
      }),
    );

    const client = new SerpApiClient(CONFIG);
    await expect(client.google({ q: "coffee" })).rejects.toBeInstanceOf(
      SerpApiAuthError,
    );
  });

  it("treats HTTP 200 with an 'error' (invalid key) as an auth error and redacts the key", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        error: "Invalid API key. Your searches will not be performed.",
      }),
    );

    const client = new SerpApiClient(CONFIG);
    let captured: unknown;
    try {
      await client.google({ q: "coffee" });
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeInstanceOf(SerpApiAuthError);
    // The thrown error (and its serialized form) must never contain the key.
    const serialized = JSON.stringify({
      message: (captured as Error).message,
      stack: (captured as Error).stack,
      err: captured,
      details: (captured as SerpApiError).details,
    });
    expect(serialized).not.toContain(API_KEY);
  });

  it("treats HTTP 200 with a non-auth 'error' as a SerpApi API error", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        error: "Google hasn't returned any results for this query.",
      }),
    );

    const client = new SerpApiClient(CONFIG);
    let captured: unknown;
    try {
      await client.google({ q: "asdkjhaskdjh" });
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeInstanceOf(SerpApiError);
    expect(captured).not.toBeInstanceOf(SerpApiAuthError);
    expect((captured as SerpApiError).code).toBe("SERPAPI_API_ERROR");
  });

  it("treats search_metadata.status === 'Error' as a SerpApi API error", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        search_metadata: { id: "x", status: "Error", error: "Backend failure." },
      }),
    );

    const client = new SerpApiClient(CONFIG);
    await expect(client.google({ q: "coffee" })).rejects.toBeInstanceOf(
      SerpApiError,
    );
  });

  it("retries HTTP 429 and throws SerpApiRateLimitError after maxRetries", async () => {
    const rateLimited = () =>
      jsonResponse(429, { error: "Your account has run out of searches." });
    // maxRetries = 2 → initial attempt + 2 retries = 3 total calls.
    fetchMock
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited());

    const client = new SerpApiClient(CONFIG);
    await expect(client.google({ q: "coffee" })).rejects.toBeInstanceOf(
      SerpApiRateLimitError,
    );
    expect(fetchMock).toHaveBeenCalledTimes(CONFIG.maxRetries + 1);
  });

  it("throws SerpApiTimeoutError when the request aborts", async () => {
    fetchMock.mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        const signal = init?.signal;
        if (signal) {
          signal.addEventListener("abort", () => {
            const err = new Error("aborted");
            err.name = "AbortError";
            reject(err);
          });
        }
      });
    });

    const client = new SerpApiClient({ ...CONFIG, maxRetries: 0 });
    await expect(client.google({ q: "coffee" })).rejects.toBeInstanceOf(
      SerpApiTimeoutError,
    );
  });

  it("calls /account.json with the api_key", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        account_id: "acc_1",
        account_email: "user@example.com",
        plan_name: "Developer",
        plan_searches_left: 4000,
        total_searches_left: 4000,
      }),
    );

    const client = new SerpApiClient(CONFIG);
    const result = await client.account();
    expect(result.plan_name).toBe("Developer");

    const calledUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(calledUrl).toContain("/account.json");
    expect(calledUrl).toContain("api_key=");
  });

  it("returns a JSON array for /locations.json", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, [
        {
          id: "585069bdee19ad271e9bc072",
          name: "Austin, TX",
          canonical_name: "Austin,Texas,United States",
          country_code: "US",
          target_type: "DMA Region",
          reach: 5560000,
          gps: [-97.7430608, 30.267153],
        },
      ]),
    );

    const client = new SerpApiClient(CONFIG);
    const result = await client.locations({ q: "Austin" });
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]?.canonical_name).toBe("Austin,Texas,United States");

    const calledUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(calledUrl).toContain("/locations.json");
    expect(calledUrl).toContain("q=Austin");
  });

  it("never leaks the API key in thrown error messages", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        error: "Invalid API key.",
      }),
    );

    const client = new SerpApiClient(CONFIG);
    let captured: unknown;
    try {
      await client.google({ q: "coffee" });
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeDefined();
    const serialized = JSON.stringify({
      message: (captured as Error).message,
      stack: (captured as Error).stack,
      err: captured,
    });
    expect(serialized).not.toContain(API_KEY);
  });
});
