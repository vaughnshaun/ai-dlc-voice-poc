# Voice Metrics

Voice Metrics is a local-first proof of concept for two provider-backed workflows:

- Generate a two-speaker conversation from a prompt, review the script, edit tone and mood, and render downloadable audio.
- Upload a recorded conversation, transcribe it, ask up to five questions, and receive metrics plus plain-language answers.

## Workspace Layout

- `apps/backend`: Fastify API for generation, transcription, and transcript analysis.
- `apps/frontend`: React/Vite interface for the generation and analysis flows.
- `packages/contracts`: Shared Zod schemas and TypeScript contract types.
- `aidlc-docs`: AI-DLC planning, design, state tracking, and audit artifacts.

## Provider Setup

1. Copy `.env.example` to `.env`.
2. Set `OPENAI_API_KEY`.
3. Optionally set `GENERATION_API_KEY` if you want backend route protection during local demos.
4. Adjust models or timeout values only if your provider account needs different defaults.

## Local Run

1. Install dependencies with `npm install`.
2. Start the backend with `npm run dev:backend`.
3. Start the frontend with `npm run dev:frontend`.
4. Open `http://localhost:5173`.

## Generation Marker Terms

The generation workflow includes speaker-specific tone and mood markers.

- Marker IDs such as `Speaker A-5-2` are internal identifiers. They usually reflect the speaker plus the line index or marker position used when the marker was created, followed by a uniqueness suffix.
- In `Speaker A-5-2`, `Speaker A` is the speaker, `5` is the referenced line/position, and `2` is an extra differentiator so multiple markers can stay unique.
- The exact marker ID text is less important than the actual marker fields: `speaker`, `line index`, `tone`, `mood`, and optional `review label`.
- `Review label`: a short human-readable note attached to a marker, such as `opens calm`, `gets frustrated`, or `reassuring handoff`.
- It is mainly there to help you review and edit why a tone or mood shift exists for a speaker at a specific point in the script.
- It does not control validation by itself, but the backend may pass it through as extra TTS guidance to help preserve intent.

### Marker Troubleshooting

If you see an error like `Marker Speaker A-5-2 must point to a line spoken by Speaker A`, the marker's `speaker` and `line index` no longer match the current script.

- Line indexes are zero-based, so line `0` is the first dialogue line in the script.
- A `Speaker A` marker must point to a line that starts with `Speaker A:`.
- A `Speaker B` marker must point to a line that starts with `Speaker B:`.
- If the script changed after the marker was created, update either:
  - the marker's `line index` so it points to the correct speaker line, or
  - the marker's `speaker` if the marker should really belong to the other speaker.

Example:

```text
0 Speaker A: Hello
1 Speaker B: Hi
2 Speaker A: I need help
3 Speaker B: Sure
```

A marker with `speaker = Speaker A` and `line index = 3` will fail, because line `3` is spoken by `Speaker B`.

## Testing

- `npm run test`
- `npm run typecheck`

Property-based tests use `fast-check` with a fixed seed (`20260618`) for reproducibility.

## Cost Notes

- Demo usage is intended to stay near free-tier or low paid-tier usage by keeping scripts short and uploads moderate.
- Script generation uses a small OpenAI chat model, transcript analysis uses `gpt-4o`, and audio rendering uses `gpt-4o-mini-tts`.
- Productionizing this app would require budget controls, persistent job tracking, retries with backoff, and request throttling.
