# Infrastructure Design - Generation Flow Unit

## Scope
This document maps the approved functional and NFR design for Generation Flow Unit to concrete V1 infrastructure.
This continuation also covers the infrastructure implications of speaker-specific tone/mood shift markers and fidelity-note reporting.

## Deployment Context
- Primary target: localhost-only development and demo execution.
- Cloud mapping: provider-agnostic for this stage.
- Runtime shape: single-node, process-local deployment.

## Service Mapping

### Frontend Runtime
- Service type: local React development server.
- Role: render generation workflow UI and call backend REST APIs.
- Scaling: not required in V1.

### Backend Runtime
- Service type: single long-running Node.js Fastify process.
- Role: expose generation APIs, coordinate async jobs, validate marker-aware payloads, call OpenAI providers, and attach fidelity-note metadata where needed.
- Scaling: no autoscaling and no replica orchestration in V1.

### Provider Integrations
- OpenAI LLM for script and tone/mood generation.
- OpenAI TTS for audio generation.
- Outbound network dependencies only; no inbound provider callbacks required.
- Marker metadata is generated and validated inside application code; no separate provider or infrastructure service is introduced for marker processing.

## Compute Infrastructure Design
- One backend process handles request traffic and in-process async job coordination.
- One frontend dev process serves local UI assets.
- No container platform, no serverless deployment, no compute fleet manager in V1.

## Storage Infrastructure Design

### Session and Job State
- Storage mode: in-memory process store only.
- Persistence scope: lifetime of backend process.
- Restart behavior: state loss on restart is accepted by design.
- Approved generation snapshots must retain the bound script revision plus marker set long enough to support explicit audio retry.

### Audio Artifact Handling
- Generated audio is streamed directly from backend memory/buffer.
- No filesystem retention and no object storage persistence in V1.

### Marker Metadata Handling
- Marker sets are stored as process-bound request/response metadata attached to preview, draft, and approved generation state.
- No standalone persistence tier, cache, or object storage path is introduced for marker metadata in V1.

## Messaging Infrastructure Design
- Async execution uses in-process job coordinator.
- Queue abstraction is defined for future external broker migration.
- No managed queue service is required for V1.
- Marker validation executes inline before audio jobs are dispatched; fidelity notes, when present, travel back on the same job-result path.

## Networking Infrastructure Design

### API Boundary
- Single backend service exposes REST endpoints directly.
- No API gateway or reverse-proxy split required for this stage.
- Marker-aware generation requests use the same backend boundary and do not require a new infrastructure ingress path.

### Status Transport
- Job status uses HTTP polling endpoints only.
- SSE/WebSocket transport is deferred.
- Polling payloads may include fidelity-note metadata for successful best-effort audio results.

### CORS Policy
- CORS posture remains open for V1 environments per approved answer.
- Risk accepted for local-focused development; tighten in later environments.

## Security and Secret Management
- API access is protected by server-side API key middleware.
- Secrets/config are supplied via local environment variables (.env pattern).
- No external secret manager integration in V1.
- Marker payload validation happens inside the backend trust boundary before provider synthesis requests are issued.

## Monitoring and Operations
- Logging sink: local stdout/console only.
- Health model: health-check endpoint only, no automated alerting.
- Observability remains minimal and error-focused.
- Marker-validation failures and fidelity-warning events remain application-level diagnostics over the same local logging sink.

## Shared Infrastructure Decision
- Shared cross-unit platform components are not defined in this stage.
- Infrastructure remains unit-local for Generation Flow Unit.

## Non-Functional Alignment
- Supports async job and polling pattern from NFR design.
- Preserves low-complexity local-first runtime assumptions.
- Maintains process-bound resilience constraints and retry behavior.
- Preserves one shared marker contract and revision-aligned approved snapshot handling without adding extra infrastructure services.

## Deferred Items (Out of V1 Scope)
- Managed queue broker.
- Persistent state store (Redis/DB).
- Object storage lifecycle policies.
- Managed logging and alerting platform.
- Tight non-local CORS and production perimeter hardening.
- Dedicated prosody/orchestration infrastructure or secondary TTS providers solely for expressive enhancement.
