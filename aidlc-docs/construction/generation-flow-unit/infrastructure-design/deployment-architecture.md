# Deployment Architecture - Generation Flow Unit

## Topology Summary
The V1 topology is a local single-node architecture with two local processes and outbound provider calls.
Marker-aware generation remains inside this same topology and does not introduce additional runtime nodes.

## Runtime Nodes

### Node 1: Frontend Process
- Type: React development server.
- Responsibilities:
  - Present prompt, preview, edit, and retry flows.
  - Call backend generation endpoints.
  - Poll for async job status.

### Node 2: Backend Process
- Type: Node.js Fastify service.
- Responsibilities:
  - Validate API key middleware.
  - Handle generation and status endpoints.
  - Validate revision-aligned marker payloads before audio generation.
  - Coordinate in-process async jobs.
  - Hold in-memory session/job state.
  - Hold approved script-plus-marker snapshots for retry.
  - Attach fidelity-note metadata when provider output is best-effort.
  - Stream generated audio response.

### External Dependencies
- OpenAI LLM endpoint.
- OpenAI TTS endpoint.

## Request Flows

### Script Generation Flow
1. Frontend sends generation request to backend.
2. Backend creates in-process job and calls OpenAI LLM.
3. Frontend polls status endpoint until completion.
4. Backend returns script/tone/mood payload plus marker metadata.

### Audio Generation Flow
1. Frontend submits approved script plus marker-aware payload for audio generation.
2. Backend validates marker alignment against the approved script revision.
3. Backend creates audio job and calls OpenAI TTS.
4. Frontend polls status endpoint until completion.
5. Backend streams generated audio to frontend and may attach fidelity notes if expressive transitions were approximated.

### Retry Flow
1. On audio failure, frontend triggers explicit retry.
2. Backend reuses approved script-plus-marker snapshot from memory.
3. New audio job runs via same provider path.

## Deployment Constraints
- Single-process backend; no clustering.
- No external queue or distributed cache.
- No persistent storage layer.
- CORS remains open in V1 per approved infrastructure choice.
- Marker validation and fidelity-note construction remain application-local concerns within the backend process.

## Configuration Model
- Runtime config and API keys supplied by local environment variables.
- Health endpoint exposed for manual runtime verification.

## Reliability and Failure Boundaries
- Provider calls enforce timeout and bounded retry behavior from NFR design.
- Process restart clears state and active jobs.
- Failures are surfaced through polling status and API error mapping.
- Marker-validation failures terminate before provider synthesis; fidelity-note cases return success with warning metadata.

## Future Evolution Path
- Add queue backend behind existing job abstraction.
- Add persistent state store when durability becomes required.
- Add object storage for audio retention and signed download URLs.
- Introduce stricter CORS/network policy outside local environments.
- Add centralized logging and alerting integration.
- Consider richer provider-routing or prosody-specific infrastructure only if V2 requires stronger expressive guarantees.
