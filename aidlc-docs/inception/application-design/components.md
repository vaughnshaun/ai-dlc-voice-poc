# Components

## Design Inputs Applied
- Boundary strategy: Hybrid (feature-first structure with layered internals)
- Contract style: Strict typed schemas shared across frontend/backend
- Orchestration pattern: Event/queue oriented for flow coordination
- Failure handling: No automatic provider retries in endpoints; user-driven retry
- File processing: In-memory processing for V1 upload targets
- Shared concerns: Validation, cost estimation, config/credentials, observability

## Top-Level Component Groups

### Generation Feature Group
| Component | Purpose | Responsibilities | Key Interfaces |
|---|---|---|---|
| Generation UI | Capture prompt and preview edits | Submit script-generation request, render preview, display/edit speaker-level tone/mood shift markers, submit marker-aware audio-generation request | HTTP API client, shared request/response schemas |
| Generation Controller | HTTP boundary for generation endpoints | Validate contracts including marker payloads, map request to orchestrator calls, map errors to API responses | `POST /api/conversations/generate-script`, `POST /api/conversations/generate-audio` |
| Generation Orchestrator | Coordinate generation flow steps | Route commands through domain services and queue/task boundaries, preserve marker-aware script metadata, compose final response payloads | `generateScript(command)`, `generateAudio(command)` |
| Script Service | Script/tone/mood generation behavior | Build provider request payloads, normalize script metadata, derive speaker-specific tone/mood shift markers, estimate token usage | `createScript(prompt, length)` |
| Audio Service | Audio generation behavior | Parse speaker turns and marker data, build TTS instructions that preserve per-speaker shifts, produce audio metadata and fidelity notes | `createAudio(script, markers, format)` |
| LLM Adapter | External LLM integration | Provider request/response mapping, timeout classification, provider-specific error translation, return structured marker-capable generation output | `generateConversation(input)` |
| TTS Adapter | External TTS integration | Voice/expression selection mapping, synthesis request execution, provider error translation, surface best-effort fidelity limits | `synthesizeAudio(input)` |

### Analysis Feature Group
| Component | Purpose | Responsibilities | Key Interfaces |
|---|---|---|---|
| Analysis UI | Upload and analysis interaction | Upload audio, request transcription/analysis, poll status, render answers/metrics | HTTP API client, shared request/response schemas |
| Analysis Controller | HTTP boundary for analysis endpoints | Validate file/question contracts, route to orchestrator/services, map errors | `POST /api/conversations/upload`, `POST /api/conversations/{id}/transcribe`, `POST /api/conversations/{id}/analyze`, `GET /api/conversations/{id}/status` |
| Analysis Orchestrator | Coordinate transcription + analysis flow | Start queued work, collect outputs, enforce request lifecycle states | `startTranscription(command)`, `startAnalysis(command)` |
| Upload Service | Audio intake behavior | Validate file type/size, in-memory buffering, metadata extraction | `acceptUpload(file)` |
| Transcription Service | Speech-to-text behavior | Submit transcription tasks, normalize transcript output, capture confidence/language | `transcribe(uploadId)` |
| Analysis Service | LLM Q&A/metrics behavior | Build analysis prompts, map answers to schema, compute/attach metrics and cost | `analyzeTranscript(uploadId, questions, mode)` |
| STT Adapter | External speech-to-text integration | Provider request/response mapping, provider error classification | `transcribeAudio(input)` |

### Shared Layer
| Component | Purpose | Responsibilities | Key Interfaces |
|---|---|---|---|
| Shared Contract Validator | Enforce strict API schemas | Validate all command DTOs and response DTOs at boundaries, including speaker-level tone/mood marker structures | `validateRequest(schema, payload)`, `validateResponse(schema, payload)` |
| Error Mapper | Consistent user-facing/API errors | Classify technical/provider errors into stable API errors | `toApiError(error)` |
| Cost Estimator | Cost transparency | Compute estimated provider costs for script/audio/transcription/analysis flows | `estimateGenerationCost(input)`, `estimateAnalysisCost(input)` |
| Provider Config | Runtime provider settings | Resolve credentials/config values, expose validated provider settings | `getLlmConfig()`, `getTtsConfig()`, `getSttConfig()` |
| Observability Hooks | Cross-cutting telemetry | Emit structured events, timings, and failure counters for flows | `trackEvent(name, data)`, `trackError(name, data)` |

## Notes
- Detailed business rules (scoring logic, transcript heuristics, prompt templates) are intentionally deferred to Functional Design.
- V1 is intentionally database-free; runtime state and artifacts are transient only.
- Dynamic tone and mood support is designed as an extension of the existing Generation Flow Unit rather than a new standalone component group.
