import { createScriptRevisionId } from "@voice-metrics/contracts";
import { describe, expect, it } from "vitest";
import {
  validateAudioJobCreateRequest,
  validatePromptRequest
} from "../features/generation/validators.js";

describe("generation validators", () => {
  const validScript = "Speaker A: Hello\nSpeaker B: Hi";

  it("accepts a valid prompt request", () => {
    const value = validatePromptRequest({
      prompt: "Create a support call between a customer and an agent.",
      conversationLength: "medium"
    });
    expect(value.prompt).toContain("support call");
  });

  it("rejects a script without both speakers", () => {
    expect(() =>
      validateAudioJobCreateRequest({
        scriptId: "3e6ec79e-cd0b-4bdb-8413-01533dbd0ca1",
        script: "Narrator: Hello",
        revisionId: createScriptRevisionId("Narrator: Hello"),
        audioFormat: "mp3"
      })
    ).toThrow(/format|Speaker A/i);
  });

  it("rejects a script that is not a back-and-forth conversation", () => {
    expect(() =>
      validateAudioJobCreateRequest({
        scriptId: "3e6ec79e-cd0b-4bdb-8413-01533dbd0ca1",
        script: "Speaker A: Hello\nSpeaker A: Still talking\nSpeaker B: Hi",
        revisionId: createScriptRevisionId("Speaker A: Hello\nSpeaker A: Still talking\nSpeaker B: Hi"),
        audioFormat: "wav"
      })
    ).toThrow(/alternate/i);
  });

  it("rejects stale revision ids", () => {
    expect(() =>
      validateAudioJobCreateRequest({
        scriptId: "3e6ec79e-cd0b-4bdb-8413-01533dbd0ca1",
        script: validScript,
        revisionId: "rev-stale",
        audioFormat: "wav"
      })
    ).toThrow(/stale/i);
  });

  it("derives marker state from the submitted script", () => {
    const value = validateAudioJobCreateRequest({
      scriptId: "3e6ec79e-cd0b-4bdb-8413-01533dbd0ca1",
      script: validScript,
      revisionId: createScriptRevisionId(validScript),
      audioFormat: "wav"
    });

    expect(value.markers).toHaveLength(2);
    expect(value.tone).toBe("casual");
  });

  it("rejects unsupported explicit expressive cues", () => {
    expect(() =>
      validateAudioJobCreateRequest({
        scriptId: "3e6ec79e-cd0b-4bdb-8413-01533dbd0ca1",
        script: "Speaker A: [tone: joyful] Hello\nSpeaker B: Hi",
        revisionId: createScriptRevisionId("Speaker A: [tone: joyful] Hello\nSpeaker B: Hi"),
        audioFormat: "wav"
      })
    ).toThrow(/Unsupported tone cue/i);
  });
});
