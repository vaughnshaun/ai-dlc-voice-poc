# NFR Requirements Clarification Questions - Generation Flow Unit

## Why Clarification Is Required
Some responses in the NFR plan intentionally deferred constraints (for example, response time, uptime, API security, and observability). To produce actionable NFR and tech stack decisions for implementation, these items need concrete V1 defaults.

Please answer all questions below.

---

## Clarifications

### CQ1. Audio generation latency target (Q2 follow-up)
You selected "No specific requirement for V1" for audio generation response time. Which practical V1 target should engineering optimize for?

A) 10-30 seconds for typical scripts
B) 30-60 seconds for typical scripts
C) Async workflow acceptable if generation may exceed 60 seconds
D) Keep unconstrained in docs and treat as best-effort

[Answer]: D

---

### CQ2. Availability expectation (Q4 follow-up)
You selected "No expectation defined yet" for uptime. Which operating expectation should be documented for V1?

A) Dev/demo environment only (best-effort, no uptime commitment)
B) Business-hours reliability target (informal, no SLA)
C) 99% uptime objective
D) Keep unconstrained in docs and treat incidents reactively

[Answer]: A

---

### CQ3. API exposure baseline (Q9 follow-up)
You selected "No security requirement for V1" for API exposure. Choose the minimum security boundary for V1:

A) Same-origin frontend only with strict CORS (no public open API)
B) Public API allowed (no auth)
C) Simple server-side API key requirement for generation endpoints
D) Localhost-only during V1 development

[Answer]: C

---

### CQ4. Logging baseline (Q18 follow-up)
You selected "No requirement for V1" for observability. Which baseline should be used in V1?

A) Console logs only (human-readable)
B) Structured JSON logs to stdout
C) Structured logs plus basic error tracking
D) Minimal errors only, no operational logs

[Answer]: D

---

### CQ5. Backend choice needed for unit-level NFR decisions (Q12 follow-up)
You selected "No preference" for backend runtime. Please pick one for V1 so NFR and testing guidance can be specific.

A) Node.js + TypeScript (Fastify)
B) Node.js + TypeScript (Express)
C) Python + FastAPI
D) Recommendation needed from AI (select one and proceed)

[Answer]: D

---

### CQ6. Provider selection needed for reliability/cost assumptions (Q13 and Q14 follow-up)
You selected recommendation-needed for both LLM and TTS providers. For V1 defaults:

A) OpenAI for both LLM and TTS
B) OpenAI LLM + ElevenLabs TTS
C) AWS Bedrock LLM + AWS Polly TTS
D) Recommendation needed from AI (select one pair and proceed)

[Answer]: A

---

### CQ7. Session persistence scope (Q7 follow-up)
You selected backend session persistence, while deployment is local development only. Which V1 persistence scope is intended?

A) In-memory backend session only (lost on server restart)
B) Lightweight local file persistence per session
C) Local database persistence (SQLite) per session
D) Browser localStorage instead (change from backend persistence)

[Answer]: A

---

### CQ8. Temporary audio retention policy for V1 (Q8 follow-up)
You selected V2 concern for long-term storage. For V1 operations, choose temporary handling:

A) Stream/download immediately and do not retain on server
B) Retain for current session only, then delete
C) Retain for 24 hours for retry convenience, then delete
D) No policy needed for V1

[Answer]: A

---
