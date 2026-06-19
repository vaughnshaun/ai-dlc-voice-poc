# NFR Design Plan - Generation Flow Unit

## Plan Execution Checklist

- [x] Step 1: Analyze NFR requirements artifacts
- [x] Step 2: Create NFR design plan
- [x] Step 3: Generate context-appropriate questions
- [x] Step 4: Collect and analyze answers
- [x] Step 5: Resolve any ambiguities
- [x] Step 6: Generate NFR design artifacts

---

## Context Summary

NFR requirements for this unit establish a local-first V1 baseline:
- Script generation target: 10 to 30 seconds.
- Audio generation: best-effort (no strict SLO).
- Reliability: manual retry flow; approved script retained for audio retry.
- Security: simple server-side API key protection for generation endpoints.
- Session scope: in-memory backend persistence only.
- Observability: minimal error logging.
- Stack defaults: React + TypeScript, Node.js + TypeScript (Fastify), OpenAI for LLM and TTS.

This stage defines how these NFR constraints are implemented through concrete design patterns and logical components.

---

## Questions

### Section 1: Resilience Patterns

**Q1. Retry policy implementation boundary**
NFR specifies no automatic retry in endpoint flow and manual user retry. Which internal resilience pattern should be used for provider calls?

A) No internal retry at all; one provider call per user action
B) One short internal retry only for transient network errors (hidden from UI)
C) Two retries with bounded exponential backoff for network timeouts only
D) Recommendation needed from AI

[Answer]: B

---

**Q2. Provider timeout strategy**
What timeout policy should be enforced for OpenAI LLM/TTS calls to prevent hanging requests?

A) Hard timeout at 30 seconds for both LLM and TTS
B) 30 seconds for LLM, 90 seconds for TTS
C) 60 seconds for LLM, 120 seconds for TTS
D) No explicit timeout in V1

[Answer]: C

---

**Q3. Failure-state recovery scope**
When a provider call fails, what state-recovery behavior should design enforce?

A) Keep full approved snapshot in memory for explicit user retry only
B) Keep snapshot and auto-resume on page reload
C) Keep only latest script text, not tone/mood metadata
D) Recommendation needed from AI

[Answer]: A

---

### Section 2: Scalability Patterns

**Q4. Single-user concurrency guard**
Even with one expected user, should the backend prevent overlapping generation jobs per session?

A) Yes, enforce one active job per session with conflict response
B) Allow overlapping jobs and keep latest result only
C) Queue jobs per session and process sequentially
D) No guard needed in V1

[Answer]: D

---

**Q5. In-memory session eviction policy**
For V1 in-memory session data, what cleanup pattern should be implemented?

A) TTL-based eviction (for example 30 minutes inactivity)
B) Cleanup only on process restart
C) Manual cleanup endpoint for development only
D) Recommendation needed from AI

[Answer]: B

---

### Section 3: Performance Patterns

**Q6. Script generation feedback pattern**
To meet the 10 to 30 second script UX target, what UI/API interaction pattern should be preferred?

A) Synchronous request/response with loading indicator
B) Async job submission with polling endpoint
C) Server-sent events stream for progressive status
D) Recommendation needed from AI

[Answer]: B

---

**Q7. Audio generation best-effort pattern**
Given best-effort audio latency, what design should be used for audio generation API flow?

A) Synchronous call and wait until complete
B) Async job + polling + explicit retry action
C) Fire-and-forget generation with callback URL
D) Recommendation needed from AI

[Answer]: B

---

### Section 4: Security Patterns

**Q8. API key enforcement design**
How should server-side API key protection be applied in V1?

A) Global middleware on all generation routes
B) Route-level guards only on provider-invoking endpoints
C) Signed short-lived token derived from frontend session
D) Recommendation needed from AI

[Answer]: A

---

**Q9. Local CORS policy strictness**
Which CORS pattern should be applied for local V1 frontend/backend operation?

A) Exact allowlist of local origins (for example localhost ports used by frontend)
B) Wildcard origin in development only
C) No CORS restrictions in V1
D) Recommendation needed from AI

[Answer]: C

---

### Section 5: Logical Components

**Q10. Non-functional component set**
Which logical components should be explicitly added in this stage?

A) Request timeout wrapper, retry policy module, session state manager, API key middleware, error mapper
B) A plus per-session job queue manager
C) A plus circuit breaker abstraction for providers
D) Recommendation needed from AI

[Answer]: A

---

**Q11. Provider abstraction strategy**
How strongly should provider coupling be abstracted in V1 design?

A) Thin adapter interfaces for LLM and TTS only
B) Full provider-agnostic domain service with strategy registry
C) No abstraction, call OpenAI SDK directly from route handlers
D) Recommendation needed from AI

[Answer]: A

---

**Q12. Observability component baseline**
Given minimal error logging, which logging component design should be implemented?

A) Centralized error logger utility with correlation ID per request
B) Inline console.error in each route/service
C) Structured logger wrapper but only error-level output enabled
D) Recommendation needed from AI

[Answer]: B

---

## Dynamic Tone and Mood Continuation

## Objective
Extend the Generation Flow Unit NFR design to support `GEN-05A`, translating the marker-aware NFR requirements into concrete resilience, validation, and compatibility patterns.

## Continuation Context
- Unit: Generation Flow Unit
- Incremental story in scope: `GEN-05A`
- Prior context reused: existing NFR design answers, updated NFR requirements, updated functional design, and dynamic-tone-mood execution plan

## Continuation Checklist
- [x] Reload the current NFR requirements and NFR design baseline
- [x] Assess whether new clarification questions are required
- [x] Extend resilience and validation patterns for marker-aware generation
- [x] Extend logical components for marker alignment and fidelity reporting
- [x] Update traceability from new marker-focused NFRs to design patterns
- [x] Validate extension-rule alignment for this stage
- [x] Prepare NFR-design review prompt

## Clarification Assessment
- No new clarification questions were required for this continuation.
- The approved NFR requirements already provide enough direction for marker-validation, fidelity-warning, and shared-contract design patterns.
- Provider-specific expressive synthesis tactics remain intentionally deferred to code-generation detail.

---

## Context-Derived Tone and Mood Follow-Up

## Objective
Refine the Generation Flow Unit NFR design for `GEN-05B` so the primary flow exposes no standalone tone/mood controls and the system automatically parses the script to derive expressive behavior.

## Continuation Context
- Unit: Generation Flow Unit
- Incremental story in scope: `GEN-05B`
- Prior context reused: current NFR requirements/design artifacts, approved functional design follow-up, and the context-derived execution plan

## Continuation Checklist
- [x] Reload the current NFR requirements and NFR design baseline
- [x] Assess whether new clarification questions are required
- [x] Extend design patterns for automatic script parsing and deterministic derived-state refresh
- [x] Extend logical components so no standalone expressive-control dependency remains in the primary flow
- [x] Update traceability from no-controls/auto-derive NFRs to concrete design patterns
- [x] Validate extension-rule alignment for this stage
- [x] Prepare NFR-design review prompt

## Clarification Assessment
- No new clarification questions were required for this continuation.
- The approved NFR requirements and functional design are explicit that the source-of-truth is the script and that no standalone expressive controls remain in the primary flow.
- Exact parsing heuristics and provider-specific expressive prompting remain intentionally deferred to code-generation detail.
