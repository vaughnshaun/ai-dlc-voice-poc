import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { analysisJobStatusResponseSchema } from "@voice-metrics/contracts";

describe("analysis property tests", () => {
  it("round-trips analysis job status payloads", () => {
    const arb = fc.record({
      jobId: fc.uuid(),
      status: fc.constantFrom("queued", "running", "succeeded", "failed")
    });

    fc.assert(
      fc.property(arb, (value) => {
        const parsed = analysisJobStatusResponseSchema.parse(JSON.parse(JSON.stringify(value)));
        expect(parsed.status).toBe(value.status);
      }),
      { seed: 20260618 }
    );
  });
});
