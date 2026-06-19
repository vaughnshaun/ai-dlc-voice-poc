# Tech Stack Decisions - Analysis Flow Unit

## Decision Summary

### TD-01 Frontend Framework
- Decision: React with TypeScript.
- Rationale: Matches existing workspace stack and confirmed preference; supports typed state for upload, transcription, question input, and results flows.

### TD-02 Backend Runtime and Framework
- Decision: Node.js with TypeScript using Fastify.
- Rationale: Consistent with the existing backend package; avoids tech stack drift and simplifies shared contract consumption.

### TD-03 Speech-to-Text Provider
- Decision: OpenAI Whisper (via OpenAI API).
- Rationale: Keeps provider surface area minimal with a single API key and consistent SDK; well-suited for V1 demo audio lengths. Replaceable behind a provider adapter interface.

### TD-04 LLM Provider for Transcript Analysis
- Decision: OpenAI for question-driven analysis.
- Rationale: Consistent with the generation flow unit; reduces credential complexity for V1 local development.

### TD-05 Session Storage Strategy
- Decision: In-memory backend session storage.
- Rationale: Supports upload, transcript, and question state across refresh for the single V1 user without requiring a database.

### TD-06 Audio File Handling
- Decision: Retain uploaded audio in backend session memory until session ends.
- Rationale: Supports transcript retry and session recovery within the active V1 flow without persistent storage.

### TD-07 Transcript Retention
- Decision: Persist transcript per backend session until explicitly cleared.
- Rationale: Supports re-analysis and refresh recovery for the V1 workflow.

### TD-08 API Protection
- Decision: Open API (no auth) for V1 prototype use.
- Rationale: Internal demo scope makes full auth unnecessary in V1.

### TD-09 Logging Strategy
- Decision: Console logging only.
- Rationale: Matches the V1 minimal observability baseline; consistent with the generation flow decision.

### TD-10 Export Delivery
- Decision: Copy-to-clipboard and plain-text file download.
- Rationale: Aligns with the approved export behavior for V1.

## Testing and PBT Tooling

### TD-11 Unit Test Runner
- Decision: Vitest for TypeScript test execution.
- Rationale: Consistent with existing workspace test setup; fast local feedback for TDD loops.

### TD-12 Testing Double Approach
- Decision: Real OpenAI Whisper and OpenAI analysis clients in runtime code, with service-boundary test doubles permitted only in unit tests.
- Rationale: Aligns with the approved V1 requirement to use real AI behavior in primary flows while preserving deterministic local TDD loops.

### TD-13 Property-Based Testing Framework (PBT-09)
- Decision: fast-check for TypeScript property-based testing.
- Rationale: Satisfies enforced extension requirement PBT-09; consistent with the generation flow unit configuration.

## Implementation Notes for Next Stage
- Define STT and LLM provider adapter interfaces so providers are replaceable in V2.
- Reuse shared error normalization utilities from the Shared Infrastructure Unit.
- Keep upload, transcript, and analysis request types in shared contracts package to prevent contract drift.
- Do not add mock or heuristic runtime fallback for upload, transcription, or analysis success paths; provider failure must surface as a clear retryable error.
