# Deployment Architecture - Analysis Flow Unit

## Topology Summary
The V1 topology is a local single-node architecture with two local processes, in-memory session state, and outbound provider calls.

## Runtime Nodes

### Node 1: Frontend Process
- Type: React development server (Vite).
- Responsibilities:
  - Present upload, transcription, question entry, and results flows.
  - Call backend analysis endpoints.
  - Poll for async job status.
  - Surface copy and text-download export actions.

### Node 2: Backend Process
- Type: Node.js Fastify service.
- Responsibilities:
  - Receive and validate file uploads.
  - Hold uploaded audio buffer in session memory.
  - Coordinate in-process transcription and analysis jobs.
  - Hold in-memory session state (upload ref, transcript, questions, results).
  - Call OpenAI Whisper for transcription.
  - Call OpenAI LLM for transcript analysis.
  - Serve export text responses.

### External Dependencies
- OpenAI Whisper (STT) endpoint.
- OpenAI LLM endpoint.

## Request Flows

### Upload Flow
1. Frontend submits multipart file to backend upload endpoint.
2. Backend validates file type and size, stores buffer in session.
3. Backend returns upload confirmation and session ID.

### Transcription Flow
1. Frontend sends explicit transcribe request.
2. Backend creates in-process transcription job and calls OpenAI Whisper.
3. Frontend polls status endpoint until completion.
4. Backend returns transcript with confidence metadata and any warning.

### Analysis Flow
1. Frontend submits questions against transcript.
2. Backend validates question set and creates analysis job.
3. Backend calls OpenAI LLM with transcript and questions.
4. Frontend polls status endpoint until completion.
5. Backend returns answers, summary, and optional metrics.

### Retry Flow
1. On transcription or analysis failure, frontend shows error with retry action.
2. User triggers retry; backend reuses session state (upload ref or transcript).
3. New job runs via same provider path.

### Export Flow
1. Frontend requests text download via export endpoint.
2. Backend serializes results to plain text and returns as file response.

## Deployment Constraints
- Single-process backend; no clustering.
- No external queue or distributed cache.
- No persistent storage layer.
- CORS remains open in V1 per approved infrastructure choice.
- Audio buffers held in memory; limited by process heap for V1 file sizes.

## Configuration Model
- Runtime config and provider API keys supplied by local environment variables.
- Health endpoint exposed for manual runtime verification.

## Reliability and Failure Boundaries
- Provider calls enforce timeout behavior from NFR design (300s STT, 120s LLM).
- Process restart clears state, uploaded files, and active jobs.
- Failures surfaced through polling status and API error mapping.
- Low-confidence transcripts return with warning; analysis not blocked.

## Future Evolution Path
- Add queue backend behind existing job abstraction.
- Add persistent state store for multi-user session support.
- Add object storage for audio file retention.
- Introduce auth, CORS hardening, and API key protection.
- Add centralized logging and alerting integration.
- Support PDF export and richer result formatting.
