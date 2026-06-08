/**
 * Typed HTTP client for the SerpApi API (https://serpapi.com).
 *
 * Wraps the documented endpoints using the global `fetch`. Each request is
 * wrapped with a timeout and a retry policy. Non-2xx responses are converted
 * into typed errors via `mapHttpError`.
 *
 * Auth model (important): SerpApi authenticates via an `api_key=<key>`
 * QUERY-STRING parameter, NOT an Authorization header. All requests are GET and
 * return JSON. The `/locations.json` endpoint does NOT require an API key (the
 * key is still appended when present — harmless).
 *
 * Error semantics (important): SerpApi sometimes returns HTTP 200 with a body
 * `{"error":"..."}` (e.g. an invalid query) and HTTP 401 with
 * `{"error":"Invalid API key. ..."}`. A failed search may also set
 * `search_metadata.status === "Error"`. We therefore check `!response.ok`
 * first, then inspect the parsed body for an error indicator even on 2xx.
 */

import type { Config } from "./config.js";
import {
  mapHttpError,
  SerpApiTimeoutError,
  SerpApiError,
  SerpApiAuthError,
  SERPAPI_API_ERROR_CODE,
} from "./errors.js";
import { logger } from "./logger.js";
import { withTimeout } from "./utils/timeout.js";
import { withRetry } from "./utils/retry.js";

/* -------------------------------------------------------------------------- */
/* Request/response types                                                      */
/* -------------------------------------------------------------------------- */

/** A primitive accepted as a query-string value. Undefined values are skipped. */
type QueryValue = string | number | boolean | undefined;
type Query = Record<string, QueryValue>;

/** Engine-specific parameters passed through to a search request. */
export type EngineParams = Record<string, string | number | boolean>;

export interface SearchParams {
  /** SerpApi engine identifier, e.g. "google", "google_news", "youtube". */
  engine: string;
  /** Engine-specific parameters (q, location, gl, hl, ...). */
  params?: EngineParams;
}

/** Fields shared by most Google-family search helpers. */
export interface CommonSearchParams {
  q: string;
  location?: string;
  gl?: string;
  hl?: string;
  num?: number;
  start?: number;
  device?: "desktop" | "mobile" | "tablet";
  google_domain?: string;
}

export interface GoogleMapsParams {
  q: string;
  ll?: string;
  type?: "search" | "place";
  gl?: string;
  hl?: string;
}

export interface YouTubeParams {
  search_query: string;
  gl?: string;
  hl?: string;
}

export interface LocationsParams {
  q?: string;
  limit?: number;
}

/**
 * SerpApi responses are JSON objects (search results, account info) or, for
 * `/locations.json`, a JSON array. We keep response types broad and pass results
 * through untouched, since the tool layer serializes them verbatim for the agent.
 */
export type SerpApiRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Client                                                                      */
/* -------------------------------------------------------------------------- */

export class SerpApiClient {
  private readonly cfg: Config;

  constructor(cfg: Config) {
    this.cfg = cfg;
  }

  /**
   * Generic search against ANY SerpApi engine. Reaches all 45+ engines via the
   * `engine` identifier plus engine-specific `params`.
   */
  search(p: SearchParams): Promise<SerpApiRecord> {
    return this.get<SerpApiRecord>("/search.json", {
      engine: p.engine,
      ...(p.params ?? {}),
    });
  }

  /** Google Search (engine=google). */
  google(p: CommonSearchParams): Promise<SerpApiRecord> {
    return this.search({ engine: "google", params: this.common(p) });
  }

  /** Google News (engine=google_news). */
  googleNews(p: CommonSearchParams): Promise<SerpApiRecord> {
    return this.search({ engine: "google_news", params: this.common(p) });
  }

  /** Google Images (engine=google_images). */
  googleImages(p: CommonSearchParams): Promise<SerpApiRecord> {
    return this.search({ engine: "google_images", params: this.common(p) });
  }

  /** Google Scholar (engine=google_scholar). */
  googleScholar(p: CommonSearchParams): Promise<SerpApiRecord> {
    return this.search({ engine: "google_scholar", params: this.common(p) });
  }

  /** Google Shopping (engine=google_shopping). */
  googleShopping(p: CommonSearchParams): Promise<SerpApiRecord> {
    return this.search({ engine: "google_shopping", params: this.common(p) });
  }

  /** Google Maps (engine=google_maps). */
  googleMaps(p: GoogleMapsParams): Promise<SerpApiRecord> {
    const params: EngineParams = { q: p.q };
    if (p.ll !== undefined) params.ll = p.ll;
    if (p.type !== undefined) params.type = p.type;
    if (p.gl !== undefined) params.gl = p.gl;
    if (p.hl !== undefined) params.hl = p.hl;
    return this.search({ engine: "google_maps", params });
  }

  /** YouTube Search (engine=youtube). */
  youtube(p: YouTubeParams): Promise<SerpApiRecord> {
    const params: EngineParams = { search_query: p.search_query };
    if (p.gl !== undefined) params.gl = p.gl;
    if (p.hl !== undefined) params.hl = p.hl;
    return this.search({ engine: "youtube", params });
  }

  /** Account information for the configured API key. */
  account(): Promise<SerpApiRecord> {
    return this.get<SerpApiRecord>("/account.json", {});
  }

  /**
   * Location lookup. Returns a JSON array of matching locations. Does NOT
   * require an API key (the key is still appended when present — harmless).
   */
  locations(p: LocationsParams): Promise<SerpApiRecord[]> {
    return this.get<SerpApiRecord[]>("/locations.json", {
      q: p.q,
      limit: p.limit,
    });
  }

  /* ----------------------------- internals ------------------------------- */

  /** Map a {@link CommonSearchParams} into an engine param record, dropping undefined. */
  private common(p: CommonSearchParams): EngineParams {
    const params: EngineParams = { q: p.q };
    if (p.location !== undefined) params.location = p.location;
    if (p.gl !== undefined) params.gl = p.gl;
    if (p.hl !== undefined) params.hl = p.hl;
    if (p.num !== undefined) params.num = p.num;
    if (p.start !== undefined) params.start = p.start;
    if (p.device !== undefined) params.device = p.device;
    if (p.google_domain !== undefined) params.google_domain = p.google_domain;
    return params;
  }

  private buildUrl(path: string, query: Query): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    }
    // Auth is a query param, appended last (when configured).
    if (this.cfg.apiKey) {
      params.append("api_key", this.cfg.apiKey);
    }
    return `${this.cfg.baseUrl}${path}?${params.toString()}`;
  }

  private async get<T>(path: string, query: Query): Promise<T> {
    const url = this.buildUrl(path, query);

    return withRetry(
      async () => {
        logger.debug("serpapi request", { method: "GET", path });

        let response: Response;
        try {
          response = await withTimeout(
            `serpapi GET ${path}`,
            this.cfg.timeoutMs,
            (signal) =>
              fetch(url, {
                method: "GET",
                signal,
                headers: {
                  Accept: "application/json",
                },
              }),
          );
        } catch (err) {
          if (err instanceof SerpApiError) {
            throw err;
          }
          // AbortError from the timeout helper, or a network failure.
          if (err instanceof Error && err.name === "AbortError") {
            throw new SerpApiTimeoutError(
              `Request to ${path} timed out after ${this.cfg.timeoutMs}ms.`,
              { cause: err },
            );
          }
          throw new SerpApiError(
            `Network error contacting SerpApi ${path}: ${
              err instanceof Error ? err.message : String(err)
            }`,
            "network_error",
            { cause: err },
          );
        }

        const parsed = await this.parseBody(response);

        // 1) Non-2xx → map to a typed HTTP error.
        if (!response.ok) {
          throw mapHttpError(response.status, parsed);
        }

        // 2) SerpApi error-in-200: a body carrying an `error` string, or a
        //    search_metadata.status of "Error".
        const apiError = this.extractApiError(parsed);
        if (apiError) {
          throw apiError;
        }

        logger.debug("serpapi response", { method: "GET", path, status: response.status });
        return parsed as T;
      },
      {
        maxRetries: this.cfg.maxRetries,
        isRetryable: (err) =>
          err instanceof SerpApiError &&
          (err.code === "rate_limit_error" ||
            err.code === "server_error" ||
            err.code === "timeout_error" ||
            err.code === "network_error"),
      },
    );
  }

  /**
   * Detect a SerpApi application-level error returned with a 2xx status. A
   * successful response is an object whose `search_metadata.status` is "Success"
   * (or an array, for locations). An error is an object with a string `error`
   * field, or `search_metadata.status === "Error"`.
   */
  private extractApiError(parsed: unknown): SerpApiError | undefined {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return undefined;
    }
    const obj = parsed as Record<string, unknown>;

    let message: string | undefined;
    if (typeof obj.error === "string" && obj.error.trim().length > 0) {
      message = obj.error;
    } else {
      const meta = obj.search_metadata;
      if (
        meta &&
        typeof meta === "object" &&
        (meta as Record<string, unknown>).status === "Error"
      ) {
        const errVal = (meta as Record<string, unknown>).error;
        message =
          typeof errVal === "string" && errVal.trim().length > 0
            ? errVal
            : "SerpApi search failed (search_metadata.status === 'Error').";
      }
    }

    if (message === undefined) {
      return undefined;
    }

    if (/invalid api key|unauthorized/i.test(message)) {
      return new SerpApiAuthError(message, { details: parsed });
    }
    return new SerpApiError(message, SERPAPI_API_ERROR_CODE, { details: parsed });
  }

  private async parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.length === 0) {
      return undefined;
    }
    try {
      return JSON.parse(text);
    } catch {
      // Non-JSON body (rare); surface the raw text so error mapping can use it.
      return text;
    }
  }
}

// Re-export so callers/tests can reference the SerpApi API-error string code.
export { SERPAPI_API_ERROR_CODE };
