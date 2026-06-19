# Services

## Service Architecture
The service layer is flow-oriented and queue-friendly:
- Generation flow service orchestration
- Analysis flow service orchestration
- Shared support services

This preserves V1 simplicity while enabling future long-running/async growth.

## Orchestration Model
- Pattern: Flow orchestrators coordinate steps through explicit commands and job states.
- Queue orientation: Commands are designed for asynchronous execution boundaries, even if some V1 operations run inline.
- Retry policy: No automatic retries in endpoint handlers. Failures are surfaced with retryable flags for explicit user retry.

## Service Definitions

### Generation Orchestrator Service
Responsibilities:
- Accept generation commands from controller layer.
- Route script-generation requests to Script Service.
- Route audio-generation requests to Audio Service.
- Preserve marker-aware script metadata between preview/edit and audio-generation requests.
- Compose typed API responses including cost estimates.
- Emit observability events around each lifecycle stage.

Interactions:
1. Validate command via Shared Contract Validator.
2. Call Script Service or Audio Service.
3. Map provider/service errors through Error Mapper.
4. Attach cost metadata and return stable response DTO.

### Analysis Orchestrator Service
Responsibilities:
- Accept upload/transcription/analysis commands from controller layer.
- Coordinate lifecycle states (`uploaded`, `transcribing`, `transcribed`, `analyzing`, `completed`, `failed`).
- Delegate to Upload, Transcription, and Analysis services.
- Expose status projection for frontend polling.

Interactions:
1. Validate command and input limits.
2. Register state transition.
3. Dispatch to downstream domain service.
4. Collect normalized output and update status view.

### Script Service
Responsibilities:
- Build LLM prompt payloads for script/tone/mood generation.
- Normalize provider output to strict internal types.
- Produce machine-readable speaker-specific tone/mood shift markers alongside script text.
- Provide token/cost estimation inputs.

### Audio Service
Responsibilities:
- Parse script speaker turns.
- Consume generated or edited tone/mood marker data.
- Build TTS synthesis request payloads that preserve per-speaker expressive shifts.
- Produce downloadable audio metadata and any best-effort fidelity notes when provider capability is limited.

### Upload Service
Responsibilities:
- Validate audio payload in-memory.
- Enforce size/type constraints.
- Produce upload metadata used by downstream services.

### Transcription Service
Responsibilities:
- Convert upload content into STT provider call format.
- Normalize transcript outputs to shared schema.
- Attach confidence/language/cost metadata.

### Analysis Service
Responsibilities:
- Build transcript-question analysis payload.
- Normalize answer and metrics structure.
- Return stable answer/summary/metric contracts.

## Shared Services

### Contract Validation Service
- Enforces strict request and response schema compliance at boundaries.
- Validates marker structures for known speakers, shift references, and supported tone/mood enums.

### Error Mapping Service
- Converts provider/internal errors into stable API errors.
- Distinguishes retryable from non-retryable failures for UI behavior.
- Supports non-failing fidelity warnings when requested expressive behavior exceeds provider capability.

### Cost Estimation Service
- Computes cost estimates for LLM, TTS, and STT usage.
- Works with developer-facing cost guidance to distinguish per-request provider estimates from environment-level demo and production budgeting.

### Provider Configuration Service
- Resolves and validates runtime provider credentials/settings.

### Observability Hook Service
- Emits structured events and timings for generation and analysis flows.

## Service Lifecycle Notes
- State is transient for V1 and stored in process memory/runtime caches.
- No persistence layer is introduced in this stage by design.
- Long-running behavior remains queue-compatible for V2 scaling.
- Dynamic tone/mood markers are treated as request/response metadata that travel with generation payloads rather than as persisted entities in V1.
