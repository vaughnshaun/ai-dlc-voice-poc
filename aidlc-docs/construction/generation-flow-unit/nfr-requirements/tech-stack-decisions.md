# Tech Stack Decisions - Generation Flow Unit

## Decision Summary

### TD-01 Frontend Framework
- Decision: React with TypeScript.
- Rationale: Matches selected preference and supports typed state handling for prompt, preview, edit, and retry flow.

### TD-02 Backend Runtime and Framework
- Decision: Node.js with TypeScript using Fastify.
- Rationale: Clarification requested AI recommendation; Fastify provides good request validation and lightweight performance for local-first V1 APIs.

### TD-03 LLM Provider
- Decision: OpenAI for script and tone/mood generation.
- Rationale: Explicit clarification choice selected OpenAI for both LLM and TTS.

### TD-04 TTS Provider
- Decision: OpenAI TTS for audio generation.
- Rationale: Keeps provider surface area minimal and simplifies credential/runtime setup for V1 local development.

### TD-05 Session Storage Strategy
- Decision: In-memory backend session storage.
- Rationale: Matches V1 local deployment scope; avoids persistence complexity while supporting retry within active process lifetime.

### TD-06 Audio Delivery Strategy
- Decision: Direct stream/serve for download with no retention.
- Rationale: Aligns with selected temporary handling and minimizes storage/security overhead.

### TD-07 API Protection
- Decision: Simple server-side API key check on generation endpoints.
- Rationale: Establishes minimum viable boundary for V1 where full auth is out of scope.

### TD-08 Logging Strategy
- Decision: Minimal error logging only.
- Rationale: Explicit V1 choice prioritizing low operational complexity.

## Testing and PBT Tooling

### TD-09 Unit Test Runner
- Decision: Vitest for TypeScript test execution.
- Rationale: Fast local feedback and straightforward TS integration for TDD loops.

### TD-10 Testing Double Approach
- Decision: Real OpenAI LLM and TTS clients in runtime code, with service-boundary test doubles permitted only in unit tests.
- Rationale: Aligns with the approved V1 requirement to use real AI behavior in primary flows while preserving deterministic local TDD loops.

### TD-11 Property-Based Testing Framework (PBT-09)
- Decision: fast-check for TypeScript property-based testing.
- Rationale: Satisfies enforced extension requirement PBT-09 for framework capability (custom generators, shrinking, reproducibility, test-runner integration).

### TD-12 Marker Contract Strategy
- Decision: Use one shared typed marker contract across script-generation responses, frontend edit state, and audio-generation requests.
- Rationale: The dynamic tone/mood continuation depends on revision-aligned, machine-readable speaker markers; one shared contract minimizes drift and simplifies validation.

### TD-13 Expressiveness Degradation Reporting
- Decision: Preserve provider choice (OpenAI) and add response-level fidelity note support instead of introducing a second specialized TTS provider in this stage.
- Rationale: Keeps the runtime surface area small for V1 while still meeting the requirement to disclose best-effort expressive degradation.

### TD-14 Automatic Derivation Strategy
- Decision: Derive tone, mood, and speaker-level expressive changes from the current script revision inside application logic without exposing standalone tone/mood controls in the primary flow.
- Rationale: Matches the approved story and functional design, keeps the user mental model script-first, and avoids confusing duplicated sources of truth.

### TD-15 Edit-Refresh Strategy
- Decision: Refresh derived expressive state after meaningful script edits using deterministic local logic wherever practical, escalating to provider-assisted generation only where already part of the existing flow.
- Rationale: Preserves responsive V1 editing behavior and avoids unnecessary provider calls during iterative draft refinement.

## Implementation Notes for Next Stage
- Define provider adapter interfaces so OpenAI clients are replaceable in V2.
- Centralize API key validation middleware in backend transport layer.
- Keep request and response schemas typed end-to-end to reduce contract drift.
- Do not add local mock or placeholder success paths for script generation or audio generation; provider failure must surface as a clear retryable error.
- Keep marker validation deterministic and local to application code so transition alignment can be tested without live-provider dependence.
- Do not introduce standalone tone/mood form controls in the primary generation UI or make backend submission depend on them.
- Keep automatic script parsing and expressive refresh logic deterministic enough to support local unit and property-based tests.
