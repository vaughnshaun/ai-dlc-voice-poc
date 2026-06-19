# Infrastructure Design - Analysis Flow Unit

## Scope
This document maps the approved functional and NFR design for the Analysis Flow Unit to concrete V1 infrastructure.

## Deployment Context
- Primary target: localhost-only development and demo execution.
- Cloud mapping: provider-agnostic for this stage.
- Runtime shape: single-node, process-local deployment.

## Service Mapping

### Frontend Runtime
- Service type: local React development server (Vite).
- Role: render upload, transcription, question entry, and results UI; call backend REST APIs; poll for async job status.
- Scaling: not required in V1.

### Backend Runtime
- Service type: single long-running Node.js Fastify process.
- Role: expose analysis APIs, receive uploaded files, coordinate async transcription and analysis jobs, call OpenAI providers.
- Scaling: no autoscaling and no replica orchestration in V1.

### Provider Integrations
- OpenAI Whisper (STT) for audio transcription.
- OpenAI (LLM) for transcript analysis.
- Outbound network dependencies only; no inbound provider callbacks required.

## Compute Infrastructure Design
- One backend process handles request traffic and in-process async job coordination.
- One frontend dev process serves local UI assets.
- No container platform, no serverless deployment, no compute fleet manager in V1.

## Storage Infrastructure Design

### Session and Job State
- Storage mode: in-memory process store only.
- Scope: upload reference, transcription result, transcript snapshot, question set, analysis result.
- Persistence scope: lifetime of backend process.
- Restart behavior: state loss on restart is accepted by design.

### Uploaded Audio File Handling
- Uploaded audio buffer is retained in session memory until the analysis session ends.
- No filesystem write and no object storage persistence in V1.
- Buffer is discarded with session on process restart.

### Transcript and Analysis Result Handling
- Transcript and analysis results persist per backend session until explicitly cleared or process restarts.
- No database persistence in V1.

## Messaging Infrastructure Design
- Async execution uses in-process job coordinator (shared with session state manager).
- Transcription and analysis jobs are coordinated via in-process queuing.
- No managed queue service is required for V1.

## Networking Infrastructure Design

### API Boundary
- Single backend service exposes REST endpoints directly.
- No API gateway or reverse-proxy split required for this stage.

### Status Transport
- Job status uses HTTP polling endpoints only.
- SSE/WebSocket transport is deferred.

### CORS Policy
- CORS posture remains open for V1 environments.
- No auth or origin restrictions for local prototype use.

## Security and Secret Management
- No API key enforcement on analysis endpoints in V1 (open access).
- Provider API keys (OpenAI Whisper, OpenAI LLM) supplied via local environment variables (.env pattern).
- No external secret manager integration in V1.

## Monitoring and Operations
- Logging sink: local stdout/console only.
- Health model: health-check endpoint only; no automated alerting.
- Observability remains minimal and error-focused.

## Export Infrastructure
- Copy-to-clipboard is handled entirely client-side (browser Clipboard API).
- Text download is served as a plain-text response from the backend export endpoint.
- No object storage or CDN delivery required.

## Non-Functional Alignment
- Supports async job and polling pattern from NFR design.
- Preserves low-complexity local-first runtime assumptions.
- Maintains process-bound resilience constraints and session recovery behavior.

## Deferred Items (Out of V1 Scope)
- Managed queue broker.
- Persistent state store (Redis/DB).
- Object storage for audio retention.
- Managed logging and alerting platform.
- Production CORS, access control, and auth hardening.
- PDF export delivery.
