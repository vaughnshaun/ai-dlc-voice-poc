# Code Generation Plan - Analysis Flow Unit Upload Defect

## Plan Execution Checklist
- [x] Step 1: Read unit design artifacts, defect requirements, workflow plan, and current upload-path code/tests.
- [x] Step 2: Confirm code location and brownfield file-modification targets in the existing frontend workspace.
- [x] Step 3: Define the implementation sequence for a safe browser upload encoding path that preserves the existing backend contract.
- [x] Step 4: Define regression test updates for the upload-click defect and surrounding analysis flow behavior.
- [x] Step 5: Define verification and documentation-summary steps for the fix.
- [x] Step 6: Wait for user approval before starting Code Generation Part 2.

---

## Single Source of Truth
This plan is the single source of truth for Code Generation of the approved analysis upload defect fix.

## Unit Context
- **Unit**: Analysis Flow Unit
- **Defect Reference**: `aidlc-docs/inception/requirements/analysis-upload-defect-requirements.md`
- **Workflow Plan**: `aidlc-docs/inception/plans/analysis-upload-defect-execution-plan.md`
- **Story Traceability**:
  - AN-01 Backend Implements Audio File Upload & Validation
  - AN-04 Frontend Implements File Upload UI
  - AN-05 Frontend Displays Transcript & Question Input Form
- **Primary Goal**: Remove the upload-click stack overflow and restore successful entry into the analysis workflow.

## Dependencies and Interfaces
- **Existing API contract to preserve**: `POST /api/analysis/upload-jobs`
- **Backend compatibility point**: backend currently expects `fileContentBase64` and decodes it with `Buffer.from(..., "base64")`
- **Frontend dependencies**:
  - `apps/frontend/src/lib/api/analysis-api.ts`
  - `apps/frontend/src/features/analysis/AnalysisPage.tsx`
  - `apps/frontend/src/features/analysis/components/AudioUploadForm.tsx`
  - `apps/frontend/src/test/AnalysisPage.test.tsx`
- **Database entities owned by this unit**: None
- **Service boundary**: Frontend upload request construction and analysis page orchestration only

## Exact File Targets
- **Modify**: `apps/frontend/src/lib/api/analysis-api.ts`
- **Modify**: `apps/frontend/src/test/AnalysisPage.test.tsx`
- **Optional modify if needed for error/state UX alignment**: `apps/frontend/src/features/analysis/AnalysisPage.tsx`
- **Optional create**: focused frontend API helper test file if the chosen implementation is easiest to verify separately
- **Documentation summary output**: `aidlc-docs/construction/analysis-flow-unit/code/`

## Detailed Generation Steps

### Step 1: Brownfield Target Validation
- [x] Confirm the existing defect remains localized to the upload request path in `apps/frontend/src/lib/api/analysis-api.ts`.
- [x] Reconfirm that no backend API schema change is required for the chosen fix.
- [x] Reconfirm that application code changes stay outside `aidlc-docs/`.

### Step 2: Safe Upload Encoding Implementation
- [x] Replace the spread-based `String.fromCharCode(...new Uint8Array(buffer))` upload encoding path with a browser-safe implementation.
- [x] Keep `fileContentBase64` in the request payload so backend decoding continues to work unchanged.
- [x] Prefer an implementation that avoids passing the full file byte array as function arguments in a single call.
- [x] Keep the upload metadata fields (`fileName`, `mimeType`, `sizeBytes`) unchanged.

### Step 3: Upload Error Handling Alignment
- [x] Verify the new upload path still surfaces thrown runtime errors through the existing `runSafely` flow in `AnalysisPage`.
- [x] If needed, make minimal `AnalysisPage.tsx` adjustments so upload failure preserves actionable status and error text.
- [x] Do not broaden the fix into unrelated transcription or analysis changes.

### Step 4: Regression Test Coverage
- [x] Update `apps/frontend/src/test/AnalysisPage.test.tsx` so the upload-click path remains covered after the encoding change.
- [x] Add regression coverage for the defect mechanism or its safe replacement path.
- [x] If necessary, add a focused test around the upload API helper to validate the encoding strategy without depending on a real browser stack overflow.
- [x] Keep tests stable and compatible with the current Vitest + Testing Library setup.

### Step 5: Code Quality and Traceability
- [ ] Ensure any helper extraction or refactor remains small and directly traceable to AN-01 / AN-04.
- [ ] Avoid introducing new contracts, endpoints, or persistence behavior.
- [ ] Keep the implementation easy to reason about for future file-size work in V2.

### Step 6: Verification
- [x] Run targeted frontend tests for the analysis flow.
- [x] Run frontend typecheck.
- [x] If the change touches shared typing or behavior more broadly than expected, run any additional minimal verification needed to restore confidence.

### Step 7: Construction Documentation Summary
- [x] Update or create the code-generation summary artifact under `aidlc-docs/construction/analysis-flow-unit/code/`.
- [x] Record modified files, regression tests added or changed, and verification performed.

## Generation Approach Summary
- **Business Logic Generation**: Localized to upload request encoding and minimal page error-flow alignment
- **Business Logic Unit Testing**: Frontend regression coverage for upload-click behavior and safe request preparation
- **API Layer Generation**: None beyond preserving the current request contract from the frontend client
- **Repository Layer Generation**: Not applicable
- **Frontend Components Generation**: Minimal, only if `AnalysisPage.tsx` needs a small resilience adjustment
- **Documentation Generation**: Construction summary artifact only
- **Deployment Artifacts Generation**: Not applicable

## Estimated Scope
- **Primary files likely changed**: 2-3
- **Testing scope**: Targeted frontend tests plus typecheck
- **Risk profile**: Low, localized brownfield modification

## Completion Notes
- User resumed execution by explicitly reporting the defect still reproduced, which served as the direct instruction to continue from planning into implementation.
- The upload request encoder now converts `ArrayBuffer` payloads to base64 in bounded chunks instead of spreading the entire byte array into a single function call.
- Backend request shape remains unchanged, so the existing `fileContentBase64` decoding path continues to work.
- Added focused frontend regression coverage in `src/test/analysis-api.test.ts` and revalidated the existing end-to-end-ish `AnalysisPage` flow test.
