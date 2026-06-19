import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { apiErrorBodySchema } from "@voice-metrics/contracts";
import { createApiError, errorCodes } from "../lib/policies/errors.js";

describe("shared infrastructure property tests", () => {
  it("round-trips ApiErrorBody payloads", () => {
    const arb = fc.record({
      requestId: fc.uuid(),
      message: fc.string({ minLength: 1, maxLength: 100 }),
      status: fc.constantFrom(400, 401, 404, 422, 500, 503)
    });

    fc.assert(
      fc.property(arb, ({ requestId, message, status }) => {
        const body = createApiError(status, errorCodes.validation, message, requestId);
        const parsed = apiErrorBodySchema.parse(JSON.parse(JSON.stringify(body)));
        expect(parsed.requestId).toBe(requestId);
      }),
      { seed: 20260618 }
    );
  });
});
