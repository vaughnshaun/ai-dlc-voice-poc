# NFR Design Plan - Analysis Flow Unit

## Plan Execution Checklist

- [x] Step 1: Analyze NFR requirements artifacts
- [x] Step 2: Create NFR design plan
- [x] Step 3: Derive design patterns from NFR answers
- [x] Step 4: Derive logical component set
- [x] Step 5: Resolve any ambiguities
- [x] Step 6: Generate NFR design artifacts

---

## Context Summary

NFR requirements for this unit establish a local-first V1 baseline:
- Upload target: 10 to 30 seconds.
- Transcription: best-effort polling model (no strict SLO).
- Analysis: best-effort polling model (no strict SLO).
- Reliability: manual retry; session state persisted in backend memory.
- Security: open API (no auth) in V1.
- Observability: console logging only.
- Stack: React + TypeScript frontend, Node.js + TypeScript (Fastify) backend, OpenAI Whisper (STT) + OpenAI LLM.

Derived design decisions:
- Async job + polling for transcription and analysis (consistent with generation unit pattern).
- In-memory session covering upload, transcript, and question state.
- Session cleanup on process restart only.
- Low-confidence transcript allowed with warning (no hard block).
- Copy + text download for export.
- Up to 5 questions per analysis request.

---

## Design Pattern Decisions

| Concern | Decision |
|---|---|
| Transcription + analysis latency | Async job submission + polling |
| Provider failure | Return error, user-triggered retry |
| Provider timeout | Enforce timeout in provider wrapper |
| Session persistence | In-memory per process lifetime |
| Upload file retention | Keep in session memory until session ends |
| Transcript retention | Keep in session memory until explicitly cleared |
| Export | Copy + text download |
| Question set size | Up to 5 per request |
| CORS | Not enforced (V1 local) |
| Auth | None (open API) |
| Logging | Console error logging only |
| Test mocking | Service-boundary mocks only |

---

## Artifacts Generated

- [x] `aidlc-docs/construction/analysis-flow-unit/nfr-design/nfr-design-patterns.md`
- [x] `aidlc-docs/construction/analysis-flow-unit/nfr-design/logical-components.md`
