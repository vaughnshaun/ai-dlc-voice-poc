import { describe, expect, it } from "vitest";
import {
  createApiError,
  errorCodes,
  isRetryableCode
} from "../lib/policies/errors.js";

describe("shared error factory", () => {
  it("creates the standardized api error shape", () => {
    const error = createApiError(503, errorCodes.analysisError, "Provider unavailable", "request-1", {
      retryable: true
    });
    expect(error.retryable).toBe(true);
    expect(error.requestId).toBe("request-1");
  });

  it("classifies retryable codes consistently", () => {
    expect(isRetryableCode(errorCodes.providerTimeout)).toBe(true);
    expect(isRetryableCode(errorCodes.validation)).toBe(false);
  });
});
