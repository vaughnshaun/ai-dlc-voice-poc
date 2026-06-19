import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  createScriptRevisionId,
  deriveScriptStyle,
  scriptJobStatusResponseSchema
} from "@voice-metrics/contracts";
import {
  deriveRevisionId,
  validateMarkersAgainstScript
} from "../features/generation/script-format.js";

describe("generation property tests", () => {
  it("round-trips script job status payloads", () => {
    const arb = fc.record({
      jobId: fc.uuid(),
      status: fc.constantFrom("queued", "running", "succeeded", "failed")
    });

    fc.assert(
      fc.property(arb, (value) => {
        const json = JSON.stringify(value);
        const parsed = scriptJobStatusResponseSchema.parse(JSON.parse(json));
        expect(parsed.jobId).toBe(value.jobId);
      }),
      { seed: 20260618 }
    );
  });

  it("keeps revision ids aligned with submitted script text", () => {
    const speakerLineArb = fc.record({
      speaker: fc.constantFrom("Speaker A", "Speaker B"),
      text: fc
        .string({ minLength: 1, maxLength: 40 })
        .filter((value) => value.trim().length > 0 && !value.includes("\n"))
    });

    const alternatingConversationArb = fc
      .tuple(
        fc.string({ minLength: 1, maxLength: 30 }).filter((value) => !value.includes("\n")),
        fc
          .string({ minLength: 1, maxLength: 30 })
          .filter((value) => value.trim().length > 0 && !value.includes("\n")),
        fc.array(
          fc.tuple(
            fc
              .string({ minLength: 1, maxLength: 30 })
              .filter((value) => value.trim().length > 0 && !value.includes("\n")),
            fc
              .string({ minLength: 1, maxLength: 30 })
              .filter((value) => value.trim().length > 0 && !value.includes("\n"))
          ),
          { minLength: 0, maxLength: 6 }
        )
      )
      .map(([aStart, bStart, pairs]) => {
        const lines = [
          { speaker: "Speaker A" as const, text: aStart },
          { speaker: "Speaker B" as const, text: bStart }
        ];

        for (const [aText, bText] of pairs) {
          lines.push({ speaker: "Speaker A" as const, text: aText });
          lines.push({ speaker: "Speaker B" as const, text: bText });
        }

        return lines;
      });

    fc.assert(
      fc.property(alternatingConversationArb, (lines) => {
        const script = lines.map((line) => `${line.speaker}: ${line.text}`).join("\n");
        expect(deriveRevisionId(script)).toBe(createScriptRevisionId(script));
      }),
      { seed: 20260619 }
    );
  });

  it("accepts baseline markers and rejects marker speaker mismatches", () => {
    const markerizedConversationArb = fc
      .array(
        fc.tuple(
          fc
            .string({ minLength: 1, maxLength: 24 })
            .filter((value) => value.trim().length > 0 && !value.includes("\n")),
          fc
            .string({ minLength: 1, maxLength: 24 })
            .filter((value) => value.trim().length > 0 && !value.includes("\n"))
        ),
        { minLength: 1, maxLength: 5 }
      )
      .map((pairs) => {
        const lines: Array<{ speaker: "Speaker A" | "Speaker B"; text: string }> = [];
        pairs.forEach(([aText, bText]) => {
          lines.push({ speaker: "Speaker A", text: aText });
          lines.push({ speaker: "Speaker B", text: bText });
        });
        return lines;
      });

    fc.assert(
      fc.property(markerizedConversationArb, fc.integer({ min: 0, max: 4 }), (lines, offset) => {
        const script = lines.map((line) => `${line.speaker}: ${line.text}`).join("\n");
        const safeIndex = Math.min(offset * 2, lines.length - 2);
        const markers = [
          {
            markerId: "a-start",
            speaker: "Speaker A" as const,
            startReferenceType: "line-index" as const,
            startReferenceValue: 0,
            tone: "professional" as const,
            mood: "positive" as const,
            createdFrom: "generated" as const
          },
          {
            markerId: "b-start",
            speaker: "Speaker B" as const,
            startReferenceType: "line-index" as const,
            startReferenceValue: 1,
            tone: "sympathetic" as const,
            mood: "neutral" as const,
            createdFrom: "generated" as const
          },
          {
            markerId: "a-shift",
            speaker: "Speaker A" as const,
            startReferenceType: "line-index" as const,
            startReferenceValue: safeIndex,
            tone: "frustrated" as const,
            mood: "urgent" as const,
            createdFrom: "user-adjusted" as const
          }
        ];

        expect(() => validateMarkersAgainstScript(script, markers)).not.toThrow();

        const mismatchedMarkers = [
          markers[0],
          markers[1],
          {
            ...markers[2],
            startReferenceValue: Math.min(safeIndex + 1, lines.length - 1)
          }
        ];

        expect(() => validateMarkersAgainstScript(script, mismatchedMarkers)).toThrow();
      }),
      { seed: 20260620 }
    );
  });

  it("derives baseline markers for both speakers from valid alternating conversations", () => {
    const alternatingConversationArb = fc
      .array(
        fc.tuple(
          fc
            .string({ minLength: 1, maxLength: 24 })
            .filter((value) => value.trim().length > 0 && !value.includes("\n")),
          fc
            .string({ minLength: 1, maxLength: 24 })
            .filter((value) => value.trim().length > 0 && !value.includes("\n"))
        ),
        { minLength: 1, maxLength: 5 }
      )
      .map((pairs) => {
        const lines: Array<{ speaker: "Speaker A" | "Speaker B"; text: string }> = [];
        pairs.forEach(([aText, bText]) => {
          lines.push({ speaker: "Speaker A", text: aText });
          lines.push({ speaker: "Speaker B", text: bText });
        });
        return lines;
      });

    fc.assert(
      fc.property(alternatingConversationArb, (lines) => {
        const derived = deriveScriptStyle(lines);
        expect(
          derived.markers.some(
            (marker) => marker.speaker === "Speaker A" && marker.startReferenceValue === 0
          )
        ).toBe(true);
        expect(
          derived.markers.some(
            (marker) => marker.speaker === "Speaker B" && marker.startReferenceValue === 1
          )
        ).toBe(true);

        const ordered = [...derived.markers].sort(
          (left, right) => left.startReferenceValue - right.startReferenceValue
        );
        expect(derived.markers).toEqual(ordered);
      }),
      { seed: 20260621 }
    );
  });
});
