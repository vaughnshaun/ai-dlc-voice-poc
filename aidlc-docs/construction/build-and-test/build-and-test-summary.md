# Build and Test Summary

## Build Status
- Build Tool: npm workspaces + TypeScript + Vite
- Build Status: Success
- Build Command: npm run build
- Verified At: 2026-06-19T16:21:12Z
- Build Artifacts:
  - apps/backend/dist
  - apps/frontend/dist
  - packages/contracts/dist
  - apps/backend/docs/openapi.json

## Test Execution Summary

### Unit Tests
- Command: npm run test
- Contracts: no direct tests; build and typecheck passed
- Backend: 34 passed, 0 failed
- Frontend: 6 passed, 0 failed
- Total direct tests: 40 passed, 0 failed
- Status: Pass

### Property-Based Tests
- Framework: fast-check
- Seeds:
  - 20260618
  - 20260619
  - 20260620
  - 20260621
- Covered suites:
  - Generation contract/status invariants
  - Script revision alignment invariants
  - Script-derived baseline marker, alignment, and rejection invariants
  - Shared ApiErrorBody round-trip and retryability invariants
  - Analysis job status round-trip, question-set invariants, transcript line invariants
- Status: Pass

### Integration Tests
- Automated integration suite: Not yet implemented as dedicated test package
- Manual integration instructions: Provided in integration-test-instructions.md, including script-first derivation refresh, revision alignment, fidelity-note handling, and derivation-error scenarios
- Status: Instruction-ready (manual execution required)

### Performance Tests
- Dedicated performance framework: Not yet integrated
- Baseline load instructions: Provided in performance-test-instructions.md
- Status: Instruction-ready (manual execution required)

### Additional Tests
- Contract tests: Covered by contracts workspace build + typecheck plus backend/frontend contract consumption (Pass)
- Security tests: Not yet implemented as dedicated scanner workflow (N/A for current stage output)
- End-to-end tests: Not yet implemented (N/A for current stage output)

## Overall Status
- Build: Current pass
- Unit Test Suite: Current pass
- Script-First Generation Flow: Verified in frontend and backend automated tests
- Ready for Operations Stage: Yes, pending user approval of Build and Test stage output

## Files Generated
- build-instructions.md
- unit-test-instructions.md
- integration-test-instructions.md
- performance-test-instructions.md
- build-and-test-summary.md

## Current Dependency Audit Note
`npm install` reported dependency audit findings: 3 moderate, 1 high, and 1 critical. These were not auto-fixed during Build and Test because automated audit fixes can introduce breaking dependency changes. Treat as a follow-up dependency remediation item.
