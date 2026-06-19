import type {
  ScriptDerivedStyle,
  ScriptLine,
  ToneMoodMarker,
  Tone,
  Mood
} from "@voice-metrics/contracts";
import { createScriptRevisionId, deriveScriptStyle } from "@voice-metrics/contracts";

const SPEAKER_LINE_PATTERN = /^(Speaker A|Speaker B):\s*(.+)$/;

type ValidationOptions = {
  minimumTurns: number;
};

const markerSortComparator = (left: ToneMoodMarker, right: ToneMoodMarker) => {
  if (left.startReferenceValue !== right.startReferenceValue) {
    return left.startReferenceValue - right.startReferenceValue;
  }
  return left.speaker.localeCompare(right.speaker);
};

export function normalizePreviewLines(lines: ScriptLine[]): ScriptLine[] {
  const normalized = lines.map((line) => ({
    speaker: line.speaker,
    text: line.text.trim()
  }));

  assertTwoSpeakerConversation(normalized, { minimumTurns: 6 });
  return normalized;
}

export function parseConversationScript(script: string): ScriptLine[] {
  const rawLines = script
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed = rawLines.map((line, index) => {
    const match = line.match(SPEAKER_LINE_PATTERN);
    if (!match) {
      throw new Error(
        `Line ${index + 1} must use the format "Speaker A: ..." or "Speaker B: ..."`
      );
    }

    return {
      speaker: match[1] as ScriptLine["speaker"],
      text: match[2].trim()
    };
  });

  assertTwoSpeakerConversation(parsed, { minimumTurns: 2 });
  return parsed;
}

export function serializeConversationScript(lines: ScriptLine[]): string {
  return normalizePreviewLines(lines)
    .map((line) => `${line.speaker}: ${line.text}`)
    .join("\n");
}

export function deriveRevisionId(script: string): string {
  return createScriptRevisionId(script);
}

export function deriveExpressiveStyleFromScript(script: string): ScriptDerivedStyle {
  return deriveScriptStyle(parseConversationScript(script));
}

export function normalizeMarkers(
  lines: ScriptLine[],
  markers: ToneMoodMarker[] | undefined,
  fallback: { tone: Tone; mood: Mood }
): ToneMoodMarker[] {
  const normalizedLines = normalizePreviewLines(lines);
  const firstSpeakerLine = new Map<ScriptLine["speaker"], number>();

  normalizedLines.forEach((line, index) => {
    if (!firstSpeakerLine.has(line.speaker)) {
      firstSpeakerLine.set(line.speaker, index);
    }
  });

  const normalizedMarkers = (markers ?? [])
    .map((marker, index) => ({
      ...marker,
      markerId: marker.markerId || `${marker.speaker}-${marker.startReferenceValue}-${index}`,
      startReferenceType: "line-index" as const,
      reviewLabel: marker.reviewLabel?.trim() || undefined
    }))
    .filter((marker) => marker.startReferenceValue < normalizedLines.length);

  for (const [speaker, lineIndex] of firstSpeakerLine.entries()) {
    const hasBaseline = normalizedMarkers.some(
      (marker) => marker.speaker === speaker && marker.startReferenceValue === lineIndex
    );

    if (!hasBaseline) {
      normalizedMarkers.push({
        markerId: `${speaker}-baseline-${lineIndex}`,
        speaker,
        startReferenceType: "line-index",
        startReferenceValue: lineIndex,
        tone: fallback.tone,
        mood: fallback.mood,
        reviewLabel: "Baseline style",
        createdFrom: "generated"
      });
    }
  }

  normalizedMarkers.sort(markerSortComparator);
  return normalizedMarkers;
}

export function validateMarkersAgainstScript(
  script: string,
  markers: ToneMoodMarker[]
): ScriptLine[] {
  const lines = parseConversationScript(script);
  const seenBaselines = new Set<ScriptLine["speaker"]>();

  for (const marker of [...markers].sort(markerSortComparator)) {
    if (marker.startReferenceType !== "line-index") {
      throw new Error("Markers must use line-index references");
    }

    const targetLine = lines[marker.startReferenceValue];
    if (!targetLine) {
      throw new Error(`Marker ${marker.markerId} references a line that does not exist`);
    }

    if (targetLine.speaker !== marker.speaker) {
      throw new Error(
        `Marker ${marker.markerId} must point to a line spoken by ${marker.speaker}`
      );
    }

    if (!seenBaselines.has(marker.speaker)) {
      const firstIndex = lines.findIndex((line) => line.speaker === marker.speaker);
      if (marker.startReferenceValue !== firstIndex) {
        throw new Error(`Speaker ${marker.speaker} must include a baseline marker at line ${firstIndex}`);
      }
      seenBaselines.add(marker.speaker);
    }
  }

  if (!seenBaselines.has("Speaker A") || !seenBaselines.has("Speaker B")) {
    throw new Error("Markers must include a baseline entry for both Speaker A and Speaker B");
  }

  return lines;
}

export function getEffectiveMarkerForLine(
  lineIndex: number,
  speaker: ScriptLine["speaker"],
  markers: ToneMoodMarker[]
): ToneMoodMarker {
  const applicable = markers
    .filter(
      (marker) =>
        marker.speaker === speaker && marker.startReferenceValue <= lineIndex
    )
    .sort(markerSortComparator);

  const current = applicable.at(-1);
  if (!current) {
    throw new Error(`No marker found for ${speaker} at line ${lineIndex + 1}`);
  }

  return current;
}

function assertTwoSpeakerConversation(
  lines: ScriptLine[],
  options: ValidationOptions
): void {
  if (lines.length < options.minimumTurns) {
    throw new Error(`Conversation must contain at least ${options.minimumTurns} dialogue turns`);
  }

  let previousSpeaker: ScriptLine["speaker"] | null = null;
  const speakers = new Set<ScriptLine["speaker"]>();

  for (const [index, line] of lines.entries()) {
    if (!line.text.trim()) {
      throw new Error(`Line ${index + 1} must include dialogue text`);
    }

    speakers.add(line.speaker);
    if (previousSpeaker === line.speaker) {
      throw new Error("Dialogue must alternate between Speaker A and Speaker B");
    }
    previousSpeaker = line.speaker;
  }

  if (!speakers.has("Speaker A") || !speakers.has("Speaker B")) {
    throw new Error("Script must include both Speaker A and Speaker B");
  }
}
