import { describe, expect, it } from "vitest";
import {
  parseConversationScript,
  serializeConversationScript
} from "../features/generation/script-format.js";

describe("script-format", () => {
  it("parses a valid two-speaker script into dialogue turns", () => {
    expect(
      parseConversationScript("Speaker A: Hello\nSpeaker B: Hi there")
    ).toEqual([
      { speaker: "Speaker A", text: "Hello" },
      { speaker: "Speaker B", text: "Hi there" }
    ]);
  });

  it("rejects dialogue that does not alternate speakers", () => {
    expect(() =>
      parseConversationScript("Speaker A: Hello\nSpeaker A: Still me\nSpeaker B: Hi")
    ).toThrow(/alternate/i);
  });

  it("serializes preview lines back into editable script text", () => {
    expect(
      serializeConversationScript([
        { speaker: "Speaker A", text: " Hello " },
        { speaker: "Speaker B", text: "Hi there" },
        { speaker: "Speaker A", text: "Need help" },
        { speaker: "Speaker B", text: "Sure" },
        { speaker: "Speaker A", text: "Thanks" },
        { speaker: "Speaker B", text: "Anytime" }
      ])
    ).toBe(
      "Speaker A: Hello\nSpeaker B: Hi there\nSpeaker A: Need help\nSpeaker B: Sure\nSpeaker A: Thanks\nSpeaker B: Anytime"
    );
  });
});
