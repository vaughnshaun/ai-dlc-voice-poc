# Integration Test Instructions

## Purpose
Validate interactions between frontend workflows, backend APIs, shared contracts, and shared infrastructure.

## Test Scenarios

### Scenario 1: Frontend Script Preview to Backend Script Job
- Description: submit prompt from frontend and verify script job lifecycle response.
- Setup:
  1. Start backend service.
  2. Start frontend service with VITE_API_URL pointing to backend.
- Test Steps:
  1. Enter prompt text in UI and submit.
  2. Observe POST /api/generation/script-jobs request.
  3. Poll GET /api/generation/script-jobs/:jobId until terminal status.
- Expected Results:
  - Job transitions queued/running to succeeded or failed.
  - On success, preview payload includes `script`, `revisionId`, `lines`, `tone`, `mood`, `markers`, and cost/token metadata.
  - Marker payload contains one baseline marker per speaker plus additional shifts where the script changes tone or mood.

### Scenario 2: Script-First Derivation Refresh and Revision Alignment
- Description: edit script text and verify the frontend refreshes derived expressive guidance from the current draft without exposing standalone tone/mood controls.
- Setup: complete Scenario 1 to obtain session and script preview.
- Test Steps:
  1. Edit the generated script text in the UI and note the displayed revision badge value changes.
  2. Confirm the UI shows updated derived tone/mood guidance and derived speaker change entries.
  3. Submit audio generation from the updated draft.
- Expected Results:
  - Submitted `POST /api/generation/audio-jobs` payload includes only `scriptId`, `revisionId`, `script`, and `audioFormat`.
  - Backend derives marker state from the submitted script and accepts the request only when the script can be parsed and derived successfully.

### Scenario 3: Frontend Audio Submit to Backend Audio Job
- Description: submit script-authoritative audio input and verify audio job lifecycle, fidelity-note behavior, and download readiness.
- Setup: complete Scenario 1 and optionally Scenario 2.
- Test Steps:
  1. Submit audio generation from the current preview or edited draft.
  2. Observe POST /api/generation/audio-jobs request.
  3. Poll GET /api/generation/audio-jobs/:jobId.
  4. If the provider approximates expressive transitions, inspect returned `fidelityNotes`.
- Expected Results:
  - Audio job completes with result metadata and downloadable payload.
  - Successful best-effort results may include `fidelityNotes[]` instead of failing the request.
  - Retry uses the same approved revision-aware snapshot and its derived expressive state.

### Scenario 4: Frontend Analysis Upload to Backend Upload and Transcription Jobs
- Description: submit an audio file from the Analysis page and verify upload plus transcription lifecycle.
- Setup:
  1. Start backend service.
  2. Start frontend service with VITE_API_URL pointing to backend.
- Test Steps:
  1. Open the Analysis page from the app navigation.
  2. Upload a supported audio file.
  3. Observe POST /api/analysis/upload-jobs.
  4. Observe GET /api/analysis/upload-jobs/:jobId polling.
  5. Observe POST /api/analysis/transcription-jobs.
  6. Observe GET /api/analysis/transcription-jobs/:jobId polling.
- Expected Results:
  - Upload job succeeds and returns uploadId.
  - Transcription job succeeds and returns transcriptId, transcript text, line items, confidence, and optional warning.

### Scenario 5: Frontend Question Analysis to Backend Analysis and Export Jobs
- Description: submit questions against a transcript and verify analysis result plus export.
- Setup: complete Scenario 3 to obtain a transcript.
- Test Steps:
  1. Enter 1-5 questions.
  2. Submit analysis.
  3. Observe POST /api/analysis/analysis-jobs.
  4. Poll GET /api/analysis/analysis-jobs/:jobId.
  5. Click export and verify GET /api/analysis/analysis-jobs/:jobId/export returns text/plain.
- Expected Results:
  - Analysis job succeeds and returns answers, summary, and metrics.
  - Export response contains the plain-text analysis report.

### Scenario 6: Shared Error and Request ID Propagation
- Description: verify standardized errors include requestId and retryable fields.
- Setup: start backend service.
- Test Steps:
  1. Send an invalid upload payload to /api/analysis/upload-jobs.
  2. Include a custom x-request-id header.
  3. Inspect the response body and response headers.
- Expected Results:
  - Response body includes status, code, message, requestId, and retryable.
  - Request ID must match the supplied header or the backend-generated UUID stored on the request context.

### Scenario 7: Script Derivation Validation Error Path
- Description: verify stale revisions or unsupported expressive cues are rejected with clear validation errors.
- Setup:
  1. Start backend service.
  2. Obtain a successful preview payload from Scenario 1.
- Test Steps:
  1. Replay `POST /api/generation/audio-jobs` with a modified script but the old `revisionId`, or with unsupported explicit cues such as `[tone: joyful]`.
  2. Inspect the response body.
- Expected Results:
  - Backend responds with `VALIDATION_ERROR`.
  - Error message explains the stale revision or unsupported derivation cue.
  - No downstream provider synthesis request is sent.

### Scenario 8: End-to-End Provider Validation
- Description: verify the real provider-backed path works with a valid `OPENAI_API_KEY`.
- Setup:
  1. Set `OPENAI_API_KEY` in `.env`.
  2. Start backend and frontend.
- Test Steps:
  1. Run one generation preview, one audio generation, and one analysis flow using a small audio sample.
  2. Confirm backend does not fall back to local mock success behavior.
- Expected Results:
  - Script preview, marker-aware audio output, transcription, and analysis all complete through real provider calls.
  - Runtime failures, if any, return standardized API errors.

## Setup Integration Test Environment

### 1. Start Required Services
```bash
chmod +x ./scripts/start-local.sh
./scripts/start-local.sh
```

### 2. Configure Service Endpoints (if starting manually)
```bash
export PORT=4000
export VITE_API_URL=http://localhost:4000
npm run dev:backend
npm run dev:frontend
```

## Run Integration Validation

### 1. Execute Existing Automated Test Suites
```bash
npm run test
```

### 2. Execute Manual Integration Workflow
- Run all scenarios above through frontend UI or API probes.
- Verify backend logs for request/response correctness.
- Verify browser network panel for endpoint contracts.
- Confirm `/docs` loads Swagger UI and matches the shipped route set.

### 3. Cleanup
- If using start-local.sh, stop with Ctrl+C.
- If running manually, terminate backend and frontend dev processes.
