import type { Mood, ScriptLine, Tone, ToneMoodMarker } from "./types.js";

export type ScriptDerivedStyle = {
  tone: Tone;
  mood: Mood;
  toneDescription: string;
  moodDescription: string;
  markers: ToneMoodMarker[];
};

type StyleState = {
  tone: Tone;
  mood: Mood;
};

const DEFAULT_STYLE: StyleState = {
  tone: "professional",
  mood: "neutral"
};

const allowedTones: Tone[] = ["professional", "casual", "frustrated", "sympathetic"];
const allowedMoods: Mood[] = ["positive", "neutral", "negative", "urgent"];

const toneKeywords: Record<Tone, string[]> = {
  professional: [
    "confirm",
    "assist",
    "account",
    "policy",
    "appointment",
    "update",
    "review"
  ],
  casual: [
    "hey",
    "hi",
    "hello",
    "thanks",
    "sure",
    "okay",
    "great"
  ],
  frustrated: [
    "frustrated",
    "angry",
    "upset",
    "annoyed",
    "complaint",
    "escalat",
    "ridiculous"
  ],
  sympathetic: [
    "sorry",
    "understand",
    "reassure",
    "appreciate",
    "glad",
    "happy to help",
    "concern"
  ]
};

const moodKeywords: Record<Mood, string[]> = {
  positive: [
    "thanks",
    "appreciate",
    "great",
    "glad",
    "happy",
    "relieved",
    "wonderful"
  ],
  neutral: [
    "check",
    "review",
    "update",
    "confirm",
    "details",
    "question",
    "information"
  ],
  negative: [
    "problem",
    "issue",
    "wrong",
    "disappointed",
    "upset",
    "frustrated",
    "complaint"
  ],
  urgent: [
    "urgent",
    "immediately",
    "asap",
    "right now",
    "today",
    "quickly",
    "emergency"
  ]
};

function normalizeForSearch(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s-]/g, " ");
}

function scoreKeywords<T extends string>(value: string, dictionary: Record<T, string[]>): T | null {
  let bestKey: T | null = null;
  let bestScore = 0;

  for (const [key, keywords] of Object.entries(dictionary) as Array<[T, string[]]>) {
    const score = keywords.reduce((total, keyword) => total + (value.includes(keyword) ? 1 : 0), 0);
    if (score > bestScore) {
      bestKey = key;
      bestScore = score;
    }
  }

  return bestScore > 0 ? bestKey : null;
}

function assertAllowedCue(
  category: "tone" | "mood",
  value: string,
  lineIndex: number
): Tone | Mood {
  const normalized = value.trim().toLowerCase();

  if (category === "tone") {
    if ((allowedTones as string[]).includes(normalized)) {
      return normalized as Tone;
    }
    throw new Error(
      `Unsupported tone cue "${value}" on line ${lineIndex + 1}. Use one of: ${allowedTones.join(", ")}.`
    );
  }

  if ((allowedMoods as string[]).includes(normalized)) {
    return normalized as Mood;
  }
  throw new Error(
    `Unsupported mood cue "${value}" on line ${lineIndex + 1}. Use one of: ${allowedMoods.join(", ")}.`
  );
}

function extractExplicitCues(
  text: string,
  lineIndex: number
): { strippedText: string; tone?: Tone; mood?: Mood; usedExplicitCue: boolean } {
  let tone: Tone | undefined;
  let mood: Mood | undefined;
  let usedExplicitCue = false;

  const strippedText = text.replace(/\[([^\]]+)\]/g, (_, rawContent: string) => {
    const segments = rawContent
      .split(/[;,]/)
      .map((segment) => segment.trim())
      .filter(Boolean);

    let matchedCue = false;

    for (const segment of segments) {
      const match = segment.match(/^(tone|mood)\s*[:=]\s*([a-z-]+)$/i);
      if (!match) {
        continue;
      }

      matchedCue = true;
      usedExplicitCue = true;
      const [, category, value] = match;
      const normalized = assertAllowedCue(category.toLowerCase() as "tone" | "mood", value, lineIndex);

      if (category.toLowerCase() === "tone") {
        tone = normalized as Tone;
      } else {
        mood = normalized as Mood;
      }
    }

    return matchedCue ? " " : `[${rawContent}]`;
  });

  return {
    strippedText: strippedText.replace(/\s+/g, " ").trim(),
    tone,
    mood,
    usedExplicitCue
  };
}

function buildDescription(
  kind: "tone" | "mood",
  overall: Tone | Mood,
  shiftSummaries: string[]
): string {
  if (shiftSummaries.length === 0) {
    return `Derived from the script. Overall ${kind} remains ${overall} across both speakers.`;
  }

  const highlights = shiftSummaries.slice(0, 3).join("; ");
  return `Derived from the script. Overall ${kind} is ${overall}, with notable changes: ${highlights}.`;
}

function summarizeOverall<T extends string>(values: T[], fallback: T): T {
  const counts = new Map<T, number>();

  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  let best = fallback;
  let bestCount = 0;

  for (const [value, count] of counts.entries()) {
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  }

  return best;
}

export function deriveScriptStyle(lines: ScriptLine[]): ScriptDerivedStyle {
  const speakerState = new Map<ScriptLine["speaker"], StyleState>();
  const markers: ToneMoodMarker[] = [];
  const tones: Tone[] = [];
  const moods: Mood[] = [];
  const toneShiftSummaries: string[] = [];
  const moodShiftSummaries: string[] = [];

  for (const [index, line] of lines.entries()) {
    const cueData = extractExplicitCues(line.text, index);
    if (!cueData.strippedText) {
      throw new Error(
        `Line ${index + 1} must include dialogue text in addition to any style cues.`
      );
    }

    const normalizedText = normalizeForSearch(`${cueData.strippedText} ${line.text}`);
    const previous = speakerState.get(line.speaker) ?? DEFAULT_STYLE;

    const inferredTone =
      cueData.tone ??
      scoreKeywords(normalizedText, toneKeywords) ??
      previous.tone;
    const inferredMood =
      cueData.mood ??
      scoreKeywords(normalizedText, moodKeywords) ??
      previous.mood;

    tones.push(inferredTone);
    moods.push(inferredMood);

    const styleChanged =
      !speakerState.has(line.speaker) ||
      previous.tone !== inferredTone ||
      previous.mood !== inferredMood;

    if (styleChanged) {
      markers.push({
        markerId: `${line.speaker.toLowerCase().replace(/\s+/g, "-")}-${index}-${inferredTone}-${inferredMood}`,
        speaker: line.speaker,
        startReferenceType: "line-index",
        startReferenceValue: index,
        tone: inferredTone,
        mood: inferredMood,
        reviewLabel: cueData.usedExplicitCue
          ? `Explicit cue at line ${index + 1}`
          : `Derived from line ${index + 1}`,
        createdFrom: "generated"
      });

      if (speakerState.has(line.speaker) && previous.tone !== inferredTone) {
        toneShiftSummaries.push(
          `${line.speaker} shifts to ${inferredTone} at line ${index + 1}`
        );
      }

      if (speakerState.has(line.speaker) && previous.mood !== inferredMood) {
        moodShiftSummaries.push(
          `${line.speaker} shifts to ${inferredMood} at line ${index + 1}`
        );
      }
    }

    speakerState.set(line.speaker, {
      tone: inferredTone,
      mood: inferredMood
    });
  }

  const overallTone = summarizeOverall(tones, DEFAULT_STYLE.tone);
  const overallMood = summarizeOverall(moods, DEFAULT_STYLE.mood);

  return {
    tone: overallTone,
    mood: overallMood,
    toneDescription: buildDescription("tone", overallTone, toneShiftSummaries),
    moodDescription: buildDescription("mood", overallMood, moodShiftSummaries),
    markers
  };
}
