/**
 * Typed error hierarchy for the SerpApi MCP server.
 *
 * `SerpApiError` is the base; subclasses map to distinct failure modes. HTTP
 * responses are converted into the right subclass via `mapHttpError()`, and any
 * error can be rendered into an MCP-safe, API-key-redacted tool error payload
 * via `toToolError()`.
 */

import { redactObject } from "./utils/sanitize.js";

/** Stable string code attached to SerpApi API-level errors (HTTP 200 + error field). */
export const SERPAPI_API_ERROR_CODE = "SERPAPI_API_ERROR";

export type SerpApiErrorCode =
  | "auth_error"
  | "validation_error"
  | "rate_limit_error"
  | "timeout_error"
  | "server_error"
  | "network_error"
  | typeof SERPAPI_API_ERROR_CODE
  | "unknown_error";

export class SerpApiError extends Error {
  public readonly status?: number;
  public readonly code: SerpApiErrorCode;
  public readonly details?: unknown;

  constructor(
    message: string,
    code: SerpApiErrorCode,
    options?: { status?: number; details?: unknown; cause?: unknown },
  ) {
    super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = new.target.name;
    this.code = code;
    this.status = options?.status;
    this.details = options?.details;
    // Maintain prototype chain when targeting older runtimes / transpiled output.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** 401/403 — missing or invalid API key. Never retried. */
export class SerpApiAuthError extends SerpApiError {
  constructor(message: string, options?: { status?: number; details?: unknown }) {
    super(message, "auth_error", { status: options?.status ?? 401, details: options?.details });
  }
}

/** 400/422 — invalid request parameters. Never retried. */
export class SerpApiValidationError extends SerpApiError {
  constructor(message: string, options?: { status?: number; details?: unknown }) {
    super(message, "validation_error", {
      status: options?.status ?? 400,
      details: options?.details,
    });
  }
}

/** 429 — rate limited / out of searches. Retryable. */
export class SerpApiRateLimitError extends SerpApiError {
  constructor(message: string, options?: { status?: number; details?: unknown }) {
    super(message, "rate_limit_error", {
      status: options?.status ?? 429,
      details: options?.details,
    });
  }
}

/** Request exceeded the configured timeout. Retryable. */
export class SerpApiTimeoutError extends SerpApiError {
  constructor(message: string, options?: { details?: unknown; cause?: unknown }) {
    super(message, "timeout_error", { details: options?.details, cause: options?.cause });
  }
}

/** 5xx — upstream server error. Retryable. */
export class SerpApiServerError extends SerpApiError {
  constructor(message: string, options?: { status?: number; details?: unknown }) {
    super(message, "server_error", {
      status: options?.status ?? 500,
      details: options?.details,
    });
  }
}

/**
 * Extract a human-readable message from a SerpApi error response body.
 *
 * SerpApi returns errors as a JSON object with an `"error"` field, e.g.:
 *   - { "error": "Invalid API key. Your searches will not be performed..." }
 *   - { "error": "Missing query `q` parameter." }
 */
function extractMessage(body: unknown, fallback: string): string {
  if (typeof body === "string" && body.trim().length > 0) {
    return body;
  }
  if (body && typeof body === "object") {
    const obj = body as Record<string, unknown>;
    const err = obj.error;
    if (typeof err === "string" && err.trim().length > 0) {
      return err;
    }
  }
  return fallback;
}

/**
 * Map a non-2xx HTTP response to the appropriate {@link SerpApiError} subclass.
 * Reads the message from `body.error` when present.
 */
export function mapHttpError(status: number, body: unknown): SerpApiError {
  if (status === 401 || status === 403) {
    return new SerpApiAuthError(
      extractMessage(body, "Unauthorized: missing or invalid API key."),
      { status, details: body },
    );
  }
  if (status === 400 || status === 422) {
    return new SerpApiValidationError(
      extractMessage(body, "Invalid request parameters."),
      { status, details: body },
    );
  }
  if (status === 429) {
    return new SerpApiRateLimitError(
      extractMessage(body, "Rate limit exceeded or out of searches."),
      { status, details: body },
    );
  }
  if (status >= 500) {
    return new SerpApiServerError(
      extractMessage(body, `SerpApi server error (HTTP ${status}).`),
      { status, details: body },
    );
  }
  return new SerpApiError(
    extractMessage(body, `Unexpected HTTP error (status ${status}).`),
    "unknown_error",
    { status, details: body },
  );
}

/**
 * MCP tool result shape for an error. The MCP SDK expects tool handlers to
 * return `{ content: [...], isError: true }` for recoverable errors so the
 * model can read and react to them.
 */
export type ToolErrorResult = {
  isError: true;
  content: Array<{ type: "text"; text: string }>;
};

/**
 * Convert any thrown value into an MCP-safe tool error payload. All output is
 * passed through {@link redactObject} to guarantee no API key leaks back to the
 * model or the transport.
 */
export function toToolError(err: unknown): ToolErrorResult {
  let payload: {
    error: string;
    code: SerpApiErrorCode;
    status?: number;
    details?: unknown;
  };

  if (err instanceof SerpApiError) {
    payload = {
      error: err.message,
      code: err.code,
      status: err.status,
      details: err.details,
    };
  } else if (err instanceof Error) {
    payload = { error: err.message, code: "unknown_error" };
  } else {
    payload = { error: "Unknown error", code: "unknown_error", details: err };
  }

  const safe = redactObject(payload);
  const text = JSON.stringify(safe, null, 2);

  return {
    isError: true,
    content: [{ type: "text", text }],
  };
}
