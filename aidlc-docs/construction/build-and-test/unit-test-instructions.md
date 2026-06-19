# Unit Test Execution

## Run Unit Tests

### 1. Execute All Unit Tests
```bash
npm run test
```

### 2. Review Test Results
- Expected: all workspace unit tests pass.
- Test report location: terminal output from Vitest per workspace.
- Current verified baseline:
  - @voice-metrics/contracts: no direct tests; package covered by build + typecheck
  - @voice-metrics/backend: 34 tests passed
  - @voice-metrics/frontend: 6 tests passed
  - Total direct tests: 40 passed, 0 failed

### 3. Run Workspace-Specific Tests (Optional)
```bash
npm run test -w @voice-metrics/backend
npm run test -w @voice-metrics/frontend
npm run typecheck -w @voice-metrics/contracts
```

### 4. Property-Based Test Coverage
Backend PBT suites are included in `npm run test`:
- `apps/backend/src/test/pbt.generation.test.ts`
- `apps/backend/src/test/pbt.shared.test.ts`
- `apps/backend/src/test/pbt.analysis.test.ts`

The enforced PBT runs use fixed seeds for reproducibility:
- `20260618` for generation contract/status round-trip checks
- `20260619` for script revision alignment properties
- `20260620` for marker invariant and rejection properties
- `20260621` for script-derived baseline marker invariants

### 5. Fix Failing Tests
If tests fail:
1. Review Vitest output for failing files and assertions.
2. Fix source or test logic.
3. Re-run the affected workspace tests and keep the printed fast-check seed from any failing PBT output.
4. Re-run `npm run typecheck` and `npm run test` at root to confirm full pass.
