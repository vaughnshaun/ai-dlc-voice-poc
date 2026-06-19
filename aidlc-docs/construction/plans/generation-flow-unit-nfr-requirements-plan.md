# NFR Requirements Plan - Generation Flow Unit

## Plan Execution Checklist

- [x] Step 1: Analyze functional design artifacts
- [x] Step 2: Create NFR requirements plan
- [x] Step 3: Generate context-appropriate questions
- [x] Step 4: Collect and analyze answers
- [x] Step 5: Resolve any ambiguities
- [x] Step 6: Generate NFR requirements artifacts

---

## Context Summary

The Generation Flow Unit covers the script generation and audio generation workflow:
- User submits a prompt → system generates a two-speaker conversation script
- User previews, edits iteratively, and submits the final script
- System converts the approved script to audio via a TTS service
- Cost estimates are shown separately for script generation and audio generation

Tech touch points from functional design:
- LLM call for script + tone/mood generation
- TTS call for audio generation
- Frontend (React/JS) with inline editor, tone/mood controls, audio player
- Backend API serving generation endpoints
- Session-scoped state (no auth, no database persistence in V1)

---

## Questions

### Section 1: Performance Requirements

**Q1. Script generation response time**
When a user submits a prompt, how fast does script generation need to feel?

A) Under 3 seconds — near-instant feel
B) 3–10 seconds — acceptable with a loading indicator
C) 10–30 seconds — tolerable for a V1 demo/prototype
D) No specific requirement for V1

[Answer]: C

---

**Q2. Audio generation response time**
After the user submits the approved script, how fast does audio generation need to complete?

A) Under 10 seconds
B) 10–30 seconds
C) 30–60 seconds
D) Up to several minutes is acceptable — async/polling model is fine for V1
E) No specific requirement for V1

[Answer]: E

---

**Q3. Simultaneous users**
For V1, how many users do you expect to be using the generation flow at the same time?

A) 1 user (solo demo/prototype — no concurrency needed)
B) 2–5 users (small team)
C) 6–20 users (wider team or early testers)
D) More than 20 users

[Answer]: 1

---

### Section 2: Availability and Reliability

**Q4. Uptime expectations**
For V1, what is the acceptable availability level for the application?

A) Best-effort / dev mode only — downtime is acceptable anytime
B) Should be up during working hours but no formal SLA needed
C) 99% uptime expected even in V1
D) No expectation defined yet

[Answer]: D

---

**Q5. LLM / TTS provider failure handling**
If the external LLM or TTS API call fails (timeout, rate limit, error), what should the system do?

A) Show an error message and let the user retry manually (no automatic retry)
B) Retry once automatically, then fail with an error message
C) Retry up to 3 times with a short delay, then fail with an error message
D) Fail immediately and show a clear error — retries are a V2 concern

[Answer]: A

---

**Q6. Partial failure: script generation succeeded but audio generation failed**
The functional design documents retry from `audio_failed` state without re-generating the script. Is this behavior a V1 requirement or V2?

A) V1 — user must be able to retry audio without losing the approved script
B) V2 — for V1 it is acceptable to lose state and start over if audio fails
C) V1 with a simple retry button in the UI, no complex state persistence needed

[Answer]: C

---

### Section 3: Data and Storage

**Q7. Session state persistence**
The functional design uses a session-scoped state model. Should session state survive a browser refresh in V1?

A) No — if the user refreshes, they start over (acceptable for V1)
B) Yes — session state should be persisted in the backend per session
C) Yes — session state should be kept in browser localStorage
D) No requirement defined yet

[Answer]: B

---

**Q8. Generated audio storage**
After audio is generated and downloaded, should the audio file be stored server-side?

A) No — generate on demand, serve directly, do not store
B) Yes — store temporarily for the session duration, then discard
C) Yes — store permanently (object storage like S3)
D) No requirement for V1; this is a V2 concern (database/auth not in scope)

[Answer]: D

---

### Section 4: Security

**Q9. API exposure**
The generation endpoints will call external LLM and TTS APIs. Who should be able to call the backend generation API in V1?

A) Anyone (no auth, open API — acceptable for V1 prototype)
B) Only requests from the same-origin frontend (CORS restriction)
C) Simple API key header for server-to-server protection
D) No security requirement for V1

[Answer]: D

---

**Q10. Prompt injection / content moderation**
LLM prompts submitted by users could contain malicious or inappropriate content. For V1, how should this be handled?

A) No moderation — trust user input (acceptable for internal/demo use)
B) Basic length limits only (already in BR-VAL-02)
C) Add a simple content moderation check before sending to LLM
D) Use the LLM provider's built-in safety filters only (no extra validation layer)

[Answer]: D

---

### Section 5: Tech Stack Preferences

**Q11. Frontend framework**
Do you have a preference or constraint for the frontend technology?

A) React (with TypeScript preferred)
B) React (JavaScript only)
C) Vue.js
D) Plain HTML/CSS/JS (no framework)
E) No preference — recommend what fits best

[Answer]: A

---

**Q12. Backend language / runtime**
Do you have a preference or constraint for the backend?

A) Node.js / TypeScript (Express or Fastify)
B) Node.js / JavaScript (Express or Fastify)
C) Python (FastAPI or Flask)
D) No preference — recommend what fits best

[Answer]: D

---

**Q13. LLM provider**
Which LLM provider should be used for script and tone/mood generation?

A) OpenAI (GPT-4o or GPT-4 Turbo)
B) Anthropic (Claude)
C) AWS Bedrock (model TBD)
D) Open to recommendation — choose the best fit for conversational script generation
E) Already decided — I'll specify in the answer

[Answer]: D

---

**Q14. TTS provider**
Which TTS provider should be used for audio generation?

A) OpenAI TTS (tts-1 / tts-1-hd)
B) AWS Polly
C) Google Cloud Text-to-Speech
D) ElevenLabs
E) Open to recommendation — choose the best fit for natural voice quality
F) Already decided — I'll specify in the answer

[Answer]: E

---

**Q15. Packaging / deployment target**
For V1, how should the application be run?

A) Local development only — runs on localhost, no deployment needed
B) Deployable to a single cloud VM or container (e.g., EC2, ECS, or similar)
C) Serverless (e.g., AWS Lambda + API Gateway)
D) No constraint — recommend the simplest path for V1

[Answer]: A

---

### Section 6: Testability and Observability

**Q16. Test coverage expectations**
The project requires TDD. For the Generation Flow Unit, what is the expected test coverage target?

A) Unit tests only — 80%+ line coverage for business logic
B) Unit tests + integration tests against mocked LLM/TTS providers
C) Unit tests + integration tests + at least one end-to-end test for the happy path
D) Minimal — just enough tests to validate core logic works

[Answer]: A

---

**Q17. LLM/TTS mocking strategy for tests**
When writing tests for the generation flow, how should external LLM and TTS calls be handled?

A) Mock/stub at the service boundary — no real API calls in tests
B) Use a local test LLM/TTS fixture or recorded response
C) Allow real API calls in integration tests, mock in unit tests
D) No opinion — choose what makes TDD most practical

[Answer]: A
---

**Q18. Logging and observability**
For V1, what level of observability is expected?

A) Console logging only — no structured logs or external tooling
B) Structured JSON logging to stdout (can be parsed by log aggregators later)
C) Basic error tracking (e.g., Sentry) in addition to logging
D) No requirement for V1

[Answer]: D

---

## Dynamic Tone and Mood Continuation

## Objective
Extend the Generation Flow Unit NFR requirements to cover `GEN-05A`, ensuring the speaker-specific tone/mood marker workflow has explicit expectations for compatibility, validation, reliability, and testability.

## Continuation Context
- Unit: Generation Flow Unit
- Incremental story in scope: `GEN-05A`
- Prior context reused: existing generation NFR plan answers, updated functional design, updated application design, and the dynamic-tone-mood execution plan

## Continuation Checklist
- [x] Reload generation NFR context and approved functional-design continuation
- [x] Assess whether additional NFR clarification questions are required
- [x] Extend performance and reliability requirements for marker-aware generation
- [x] Extend data, validation, and compatibility requirements for marker payloads
- [x] Extend testability requirements for marker transition behavior
- [x] Update tech-stack decisions only where the continuation changes runtime expectations

---

## Context-Derived Tone and Mood Follow-Up

## Objective
Refine the Generation Flow Unit NFR requirements for `GEN-05B`, where the program automatically parses the script to derive expressive behavior and the primary flow exposes no standalone tone/mood controls.

## Continuation Context
- Unit: Generation Flow Unit
- Incremental story in scope: `GEN-05B`
- Prior context reused: current generation NFR artifacts, updated functional design, updated requirements/stories, and the context-derived execution plan

## Continuation Checklist
- [x] Reload generation NFR context and approved functional-design follow-up
- [x] Assess whether additional NFR clarification questions are required
- [x] Extend performance and reliability requirements for automatic script parsing and derived expressive refresh
- [x] Extend usability and validation requirements for a no-controls primary generation flow
- [x] Extend testability requirements for automatic derivation and stale-state replacement behavior
- [x] Update tech-stack decisions only where the follow-up changes runtime expectations

## Clarification Assessment
- No additional clarification questions were required for this continuation.
- The approved functional design and story make the source-of-truth and UX direction explicit enough for NFR refinement.
- Provider-specific parsing heuristics and exact implementation algorithms remain intentionally deferred to later stages.
- [x] Validate extension-rule alignment for this stage
- [x] Prepare NFR review prompt

## Clarification Assessment
- No new clarification questions were required for this continuation.
- The approved story and functional design already define the required NFR direction clearly enough for this stage.
- Provider-specific realization of expressive transitions remains intentionally deferred to NFR Design and Code Generation.
