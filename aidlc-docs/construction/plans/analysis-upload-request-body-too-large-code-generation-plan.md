# Code Generation Plan - Analysis Upload Request Body Too Large Defect

## Plan Execution Checklist
- [x] Step 1: Read defect requirements, workflow plan, and current frontend/backend upload-path code/tests.
- [x] Step 2: Confirm code location and brownfield file-modification targets in the existing workspace.
- [x] Step 3: Define the implementation sequence for resolving the request-body-size failure while preserving the analysis upload flow.
- [x] Step 4: Define regression test updates for request-size handling, upload success behavior, and error mapping.
- [x] Step 5: Define verification and documentation-summary steps for the fix.
- [x] Step 6: Wait for user approval before starting Code Generation Part 2.

---

## Single Source of Truth
This plan is the single source of truth for Code Generation of the approved analysis upload request-body defect fix.

## Unit Context
- **Unit**: Analysis Flow Unit with supporting backend HTTP infrastructure touchpoints
- **Defect Reference**: `aidlc-docs/inception/requirements/analysis-upload-request-body-too-large-defect-requirements.md`
- **Workflow Plan**: `aidlc-docs/inception/plans/analysis-upload-request-body-too-large-defect-execution-plan.md`
- **Story Traceability**:
  - AN-01 Backend Implements Audio File Upload & Validation
  - AN-04 Frontend Implements File Upload UI
  - AN-05 Frontend Displays Transcript & Question Input Form
- **Primary Goal**: Remove the blocking `Request body is too large` failure for supported uploads and return accurate size-related errors when uploads are actually unsupported.

## Dependencies and Interfaces
- **Existing API contract to preserve if feasible**: `POST /api/analysis/upload-jobs`
- **Current compatibility point**: backend currently accepts JSON metadata plus `fileContentBase64`
- **Frontend dependencies**:
  - `apps/frontend/src/lib/api/analysis-api.ts`
  - `apps/frontend/src/features/analysis/AnalysisPage.tsx`
  - `apps/frontend/src/test/analysis-api.test.ts`
  - `apps/frontend/src/test/AnalysisPage.test.tsx`
- **Backend dependencies**:
  - `apps/backend/src/server.ts`
  - `apps/backend/src/features/analysis/routes.ts`
  - `apps/backend/src/lib/http/error-mapper.ts`
  - `apps/backend/src/test/error-mapper.test.ts`
  - additional focused backend upload-route or server tests if needed
- **Database entities owned by this unit**: None
- **Service boundary**: Frontend upload request construction, backend request parsing/limit handling, and user-visible upload error flow

## Exact File Targets
- **Modify**: `apps/backend/src/server.ts`
- **Modify**: `apps/backend/src/lib/http/error-mapper.ts`
- **Optional modify**: `apps/backend/src/features/analysis/routes.ts`
- **Modify**: `apps/frontend/src/lib/api/analysis-api.ts` only if needed to align payload size strategy or error handling
- **Optional modify**: `apps/frontend/src/features/analysis/AnalysisPage.tsx`
- **Modify**: `apps/backend/src/test/error-mapper.test.ts`
- **Modify**: `apps/frontend/src/test/analysis-api.test.ts`
- **Modify**: `apps/frontend/src/test/AnalysisPage.test.tsx` if user-facing regression coverage needs expansion
- **Optional create**: focused backend upload route/server test file if the body-limit behavior is easiest to verify separately
- **Documentation summary output**: `aidlc-docs/construction/analysis-flow-unit/code/`

## Detailed Generation Steps

### Step 1: Brownfield Target Validation
- [x] Confirm the defect is localized to the current upload transport path between frontend request construction and backend body parsing.
- [x] Reconfirm that application code changes stay outside `aidlc-docs/`.
- [x] Reconfirm that no reverse-engineering or new brownfield discovery work is introduced.

### Step 2: Request-Size Handling Strategy
- [x] Choose the smallest viable fix path that restores supported upload behavior.
- [x] If keeping JSON + base64 payloads, explicitly configure backend request-size handling to support the accepted upload ceiling with base64 overhead accounted for.
- [x] Preserve or minimally evolve the upload contract so the existing analysis flow remains intact unless a contract change becomes strictly necessary.

### Step 3: Accurate Error Mapping
- [x] Update backend error handling so parser/body-limit failures do not surface as `PROVIDER_UNAVAILABLE`.
- [x] Ensure size-related rejections are returned as actionable client-facing errors with an appropriate status/code/message.
- [x] Keep unrelated provider and validation error behavior unchanged.

### Step 4: Frontend Upload UX Alignment
- [x] Verify the upload path still surfaces failures through the existing `runSafely` flow in `AnalysisPage`.
- [x] Make only minimal frontend changes needed so the user sees accurate upload error text after the backend fix.
- [x] Avoid broadening the change into unrelated transcription or analysis logic.

### Step 5: Regression Test Coverage
- [x] Add or update backend tests for the body-limit/error-mapping behavior.
- [x] Add or update frontend tests for the upload request path and any user-visible error handling that changes.
- [x] Keep tests stable and compatible with the current Vitest-based workspace setup.

### Step 6: Code Quality and Traceability
- [x] Keep the fix small and directly traceable to AN-01 / AN-04 / AN-05.
- [x] Avoid introducing new persistence, provider, or endpoint behavior unrelated to this defect.
- [x] Keep the implementation understandable for future V2 large-file work.

### Step 7: Verification
- [x] Run targeted backend tests for HTTP error handling and upload behavior.
- [x] Run targeted frontend tests for the analysis upload flow.
- [x] Run the relevant typecheck/build verification needed for touched packages.

### Step 8: Construction Documentation Summary
- [x] Update or create the code-generation summary artifact under `aidlc-docs/construction/analysis-flow-unit/code/`.
- [x] Record modified files, regression tests added or changed, and verification performed.

## Generation Approach Summary
- **Business Logic Generation**: Localized to backend request-size handling and error mapping, with minimal frontend alignment as needed
- **Business Logic Unit Testing**: Focused backend tests for parser/body-limit mapping and frontend tests for upload-path behavior
- **API Layer Generation**: Preserve the upload route contract if feasible; otherwise make the smallest necessary contract adjustment
- **Repository Layer Generation**: Not applicable
- **Frontend Components Generation**: Minimal, only for actionable upload error flow if the backend-facing message changes
- **Documentation Generation**: Construction summary artifact only
- **Deployment Artifacts Generation**: Not applicable

## Estimated Scope
- **Primary files likely changed**: 4-7
- **Testing scope**: Targeted backend and frontend tests, plus package-level verification for touched code
- **Risk profile**: Medium, localized cross-boundary modification

## Completion Notes
- The upload route now uses a route-specific body limit sized for the documented 50 MB audio cap plus base64/JSON overhead.
- Backend error mapping now translates Fastify parser body-limit failures into a 413 `FILE_TOO_LARGE` response with the same 50 MB limit message used by upload validation.
- Frontend regression coverage now verifies that upload-size rejections surface an actionable message to the user.
- Verification performed:
  - `npm --workspace @voice-metrics/backend run test -- src/test/error-mapper.test.ts`
  - `npm --workspace @voice-metrics/frontend run test -- src/test/AnalysisPage.test.tsx`
  - `npm --workspace @voice-metrics/backend run typecheck`
  - `npm --workspace @voice-metrics/frontend run typecheck`

## Extension Compliance Summary (Code Generation Planning Stage)
- **Security Baseline**: N/A (disabled in `aidlc-state.md`)
  - **Rationale**: Extension explicitly opted out.
- **Property-Based Testing (Partial mode)**: Compliant for planning
  - **PBT-02 (Round-trip properties)**: N/A unless the chosen implementation introduces a serialization helper that benefits from property coverage
  - **PBT-03 (Invariant properties)**: N/A unless a new pure helper is introduced
  - **PBT-07 (Generator quality)**: N/A because no PBT generators are defined in the planning artifact
  - **PBT-08 (Shrinking/reproducibility)**: N/A because no PBT execution occurs in planning
  - **PBT-09 (Framework selection)**: Compliant because the existing Vitest-based tooling remains the baseline
- **Blocking Findings**: None
