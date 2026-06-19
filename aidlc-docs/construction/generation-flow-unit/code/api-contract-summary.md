# API Contract Summary - Generation Flow Unit

## Endpoints Implemented

1. `POST /api/generation/script-jobs`
2. `GET /api/generation/script-jobs/:jobId`
3. `POST /api/generation/audio-jobs`
4. `GET /api/generation/audio-jobs/:jobId`
5. `POST /api/generation/audio-jobs/:jobId/retry`

## Shared Contracts

- Shared request/response schemas remain in `packages/contracts/src/generation/types.ts`
- Shared revision-id creation remains in `packages/contracts/src/generation/revision.ts`
- Shared deterministic script-derivation logic now lives in `packages/contracts/src/generation/derivation.ts`
- Frontend and backend import the same derivation helper so script edits and submit-time validation stay aligned

## Preview Contract

- Script preview responses include:
  - `scriptId`
  - `revisionId`
  - `script`
  - `tone`
  - `mood`
  - `toneDescription`
  - `moodDescription`
  - `markers[]`
  - estimate fields
- Preview tone/mood summaries and marker metadata are descriptive derived outputs for the current script revision, not standalone user inputs

## Script-Authoritative Audio Contract

- Audio job submission now requires only:
  - `scriptId`
  - `revisionId`
  - `script`
  - `audioFormat`
- The backend derives tone, mood, and aligned marker state from the submitted script before audio synthesis
- Audio job results may include `fidelityNotes[]` when the provider approximates requested speaker transitions

## Validation and Error Model

- Prompt validation still enforces required and length checks
- Final audio submission now validates:
  - script speaker formatting
  - submitted `revisionId` against the current script text
  - successful deterministic derivation from the latest script revision
  - derived marker alignment against the submitted script before provider synthesis
- Explicit unsupported script cues such as invalid `[tone: ...]` or `[mood: ...]` directives fail with actionable validation messages
- Retry reuses the approved backend snapshot bound to the accepted script revision and its derived expressive state
- Error codes remain `VALIDATION_ERROR`, `UNAUTHORIZED`, `PROVIDER_TIMEOUT`, `PROVIDER_ERROR`, and `INTERNAL_ERROR`
