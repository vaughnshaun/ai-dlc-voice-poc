# Requirements Document - Analysis Upload Request Body Too Large Defect

## Intent Analysis Summary
- **User request**: Open a defect against the existing AI-DLC project for the analysis upload flow failing with `Request body is too large`.
- **Request type**: Bug Fix
- **Initial scope estimate**: Single feature flow across the frontend upload client and backend upload endpoint boundary
- **Initial complexity estimate**: Moderate
- **Requirements depth**: Minimal using existing `aidlc-docs/` context and the user-provided runtime evidence

## Defect Summary
The analysis workflow currently fails when the user clicks `Upload audio`. The frontend calls `POST /api/analysis/upload-jobs`, and the backend returns a 500 response with:

```json
{
  "status": 500,
  "code": "PROVIDER_UNAVAILABLE",
  "message": "Request body is too large",
  "requestId": "4ede8be3-9b31-480e-8cd1-ce495dcc544f",
  "retryable": false
}
```

This defect blocks the analysis flow before transcription can begin.

## Confirmed Reproduction Context
- **UI trigger**: Click `Upload audio`
- **Failing endpoint**: `POST /api/analysis/upload-jobs`
- **Observed server response**: HTTP 500 with `PROVIDER_UNAVAILABLE`
- **Visible failure message**: `Request body is too large`
- **Runtime environment**: Existing AI-DLC project using the current local frontend/backend setup
- **User constraints**:
  - Use the existing `aidlc-docs/` as reference
  - Do not run a brownfield workflow
  - Do not reverse engineer; rely on existing AI-DLC artifacts

## Functional Requirements

### FR-1: Supported Uploads Must Not Fail at the Transport Boundary
- Clicking `Upload audio` with a supported V1 audio file must not fail solely because the request payload exceeds the transport/parser body limit.
- The upload path must align the effective transport limit with the product's accepted upload behavior.

### FR-2: Failure Handling Must Be Accurate and Actionable
- If an audio file is genuinely too large for the supported V1 path, the system must return a clear, domain-appropriate error instead of a generic `PROVIDER_UNAVAILABLE` 500.
- The user-facing error must explain the actionable constraint so the user can correct the request.

### FR-3: Analysis Flow Entry Must Remain Usable
- A valid supported upload must proceed far enough to create the upload job and allow the analysis flow to continue to transcription.
- The fix must preserve the existing `POST /api/analysis/upload-jobs` flow unless investigation proves a contract change is required.

## Non-Functional Requirements

### NFR-1: Scope Control
- This is a targeted defect intake for the existing analysis upload flow.
- Existing `aidlc-docs/` artifacts remain the baseline reference; no brownfield or reverse-engineering stage is allowed for this defect.

### NFR-2: Reliability
- The fix must eliminate the misleading body-size failure mode for supported uploads.
- Any remaining size-related rejection path must be deterministic and consistently surfaced.

### NFR-3: Regression Coverage
- The eventual implementation should include regression coverage around the upload request path and the oversized-body failure boundary or its replacement behavior.

### NFR-4: Local Verification
- The eventual fix must be verifiable in the local frontend/backend environment already used for this project.

## Root-Cause Notes from Existing Project Context
- The frontend currently serializes the selected audio file into `fileContentBase64` before sending JSON to `/api/analysis/upload-jobs`.
- Base64 plus JSON wrapping increases payload size relative to the original file.
- The backend currently returns the parser/body-size failure through the generic error handler as `PROVIDER_UNAVAILABLE`, which obscures the true defect.

## Out of Scope
- Reverse engineering artifacts
- New upload features outside this defect
- Broader generation or transcription changes unrelated to the upload request size failure
- V2 large-file architecture unless required to resolve this V1 defect correctly

## Acceptance Summary
This defect intake is complete when the project tracks a bug stating that clicking `Upload audio` currently fails at `POST /api/analysis/upload-jobs` with `Request body is too large`, blocks the analysis workflow before transcription, and requires a targeted fix that aligns upload transport limits and user-facing error handling.
