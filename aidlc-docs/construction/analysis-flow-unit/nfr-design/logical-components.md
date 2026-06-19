# Logical Components - NFR Design - Analysis Flow Unit

## Scope
Defines logical non-functional components and their responsibilities for implementing NFR design patterns in the Analysis Flow Unit.

## Component Inventory

### LC-01 Provider Client Wrapper (STT + LLM)
Responsibilities:
- Encapsulate OpenAI Whisper STT and OpenAI LLM SDK calls.
- Apply timeout enforcement for each provider type.
- Normalize provider errors into application error classes.

Interfaces:
- transcribeAudio(uploadRef)
- analyzeTranscript(transcript, questions, options)

Depends on:
- Timeout policy constants
- OpenAI SDK adapters

### LC-02 Timeout Policy Module
Responsibilities:
- Provide central timeout values and wrappers for async provider operations.
- Trigger timeout error mapping at boundary expiration.

Interfaces:
- withTimeout(operation, timeoutMs)
- getTimeoutFor(operationType)

Timeout values:
- STT transcription: 300 seconds
- LLM analysis: 120 seconds

Depends on:
- Operation type definitions

### LC-03 Session State Manager
Responsibilities:
- Maintain process-bound session state for upload reference, transcription result, transcript snapshot, question set, and analysis result.
- Support session lookup and update across polling cycles.

Interfaces:
- getSession(sessionId)
- updateSession(sessionId, patch)
- setTranscriptSnapshot(sessionId, snapshot)
- setAnalysisResult(sessionId, result)

Depends on:
- In-memory map store

### LC-04 Analysis Job Coordinator
Responsibilities:
- Create and track async transcription and analysis jobs.
- Expose status transitions for polling endpoints.
- Support retry creation for failed transcription or analysis jobs from session state.

Interfaces:
- createTranscriptionJob(sessionId, uploadRef)
- createAnalysisJob(sessionId, transcriptId, questions)
- getJobStatus(jobId)

Depends on:
- Session State Manager
- Provider Client Wrapper

### LC-05 Upload Handler
Responsibilities:
- Receive multipart upload, validate file type and size, and store file buffer in session.
- Emit upload progress and create UploadSession anchor.

Interfaces:
- handleUpload(request)

Depends on:
- Session State Manager
- File validation rules

### LC-06 Question Validator
Responsibilities:
- Enforce question count limit (up to 5 per request in V1).
- Enforce per-question length constraints.
- Return validation error before analysis job is created.

Interfaces:
- validateQuestions(questions)

Depends on:
- Configured limits

### LC-07 Confidence Warning Annotator
Responsibilities:
- Evaluate transcription confidence score against configured threshold.
- Attach warning metadata to transcript result when confidence is low.

Interfaces:
- annotateConfidence(transcriptionResult)

Depends on:
- Confidence threshold configuration

### LC-08 Error Mapper
Responsibilities:
- Convert internal or provider failures into stable API error responses.
- Keep user-facing error categories actionable.

Interfaces:
- toApiError(domainError)

Depends on:
- Error taxonomy definitions (shared utilities)

### LC-09 Polling Status Endpoint Handler
Responsibilities:
- Serve job status and completion payload references to frontend polling.
- Return pending/running/succeeded/failed states.

Interfaces:
- getAnalysisStatus(jobId)

Depends on:
- Analysis Job Coordinator
- Error Mapper

### LC-10 Export Handler
Responsibilities:
- Produce plain-text download artifact from analysis results.
- Include question-answer pairs and summary in readable format.

Interfaces:
- generateTextExport(analysisResult)

Depends on:
- Analysis result structure

### LC-11 Inline Error Logging Utility
Responsibilities:
- Emit minimal console error-level logs from routes and services.
- Include operation context and failure class.

Interfaces:
- logError(event)

Depends on:
- Application logging sink

## Interaction Flow

1. Upload Handler receives file, validates, stores in session, creates UploadSession.
2. User triggers transcription; Analysis Job Coordinator creates transcription job.
3. Provider Client Wrapper applies Timeout Policy Module and calls STT provider.
4. Confidence Warning Annotator evaluates result and attaches warning if needed.
5. Session State Manager stores transcript snapshot.
6. User submits questions; Question Validator enforces limits.
7. Analysis Job Coordinator creates analysis job; Provider Client Wrapper calls LLM.
8. Session State Manager stores analysis result.
9. On failure, Error Mapper builds API response; Inline Error Logging Utility records event.
10. Polling Status Endpoint Handler returns status to frontend until terminal state.
11. Export Handler produces text download artifact on request.

## Deployment and Runtime Notes
- Components are process-local and suitable for single-node local V1 operation.
- Session state is lost on process restart by design.
- No distributed queue, cache, or circuit breaker is introduced in this stage.

## Design Decisions Captured
- Async job + polling for both transcription and analysis.
- Low-confidence transcripts pass with warning rather than hard block.
- Up to 5 questions enforced by Question Validator.
- No auth or CORS restriction in V1.
- Export limited to copy + text download.
