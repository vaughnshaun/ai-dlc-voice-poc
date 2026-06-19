# Tech Stack Decisions - Shared Infrastructure Unit

## Decision Summary

### TD-01 Error Shape Standard
- Decision: status, code, message, requestId, retryable.
- Rationale: Full normalized payload as approved; supports user-facing clarity and retry signaling without over-engineering.

### TD-02 Retry Policy Default
- Decision: User-triggered retry only; no automatic retry chains.
- Rationale: Keeps V1 control flow simple and predictable; automatic retries deferred to V2.

### TD-03 Documentation Bundle
- Decision: OpenAPI + README/quickstart + `.env.example` + troubleshooting guide.
- Rationale: Full bundle required to support new-developer onboarding and ongoing operational reference.

### TD-04 Developer Setup Detail Level
- Decision: Full step-by-step setup including environment variable configuration, run commands, provider API key examples, and troubleshooting notes.
- Rationale: Combines the B and C options from the approved plan; maximizes developer readiness for V1.

### TD-05 Test Framework
- Decision: Vitest for backend and shared packages; React Testing Library for frontend components.
- Rationale: Consistent with the existing workspace; avoids test-runner fragmentation across packages.

### TD-06 Coverage Gate
- Decision: 80%+ line coverage for core shared business logic, treated as a blocking gate.
- Rationale: Ensures shared utilities that both feature units depend on are reliably tested.

### TD-07 TDD Enforcement
- Decision: Tests written before implementation is mandatory.
- Rationale: Shared infrastructure code influences both feature units; TDD discipline reduces downstream integration risk.

### TD-08 Shared Utility Location
- Decision: Centralize error and retry helpers in a common shared utilities package.
- Rationale: Prevents policy drift and avoids duplicated logic across backend and frontend.

### TD-09 Logging Strategy
- Decision: Console logging only.
- Rationale: Consistent with the V1 minimal observability baseline across all units.

### TD-10 Security Posture
- Decision: No additional security hardening at the shared layer for V1.
- Rationale: Security Baseline extension is disabled; V1 is an internal prototype scope.

## Testing and PBT Tooling

### TD-11 Property-Based Testing Framework (PBT-09)
- Decision: fast-check for property-based tests covering shared serialization and retry invariants.
- Rationale: Consistent with enforced PBT-09 requirement and the existing generation flow unit setup.

## Implementation Notes for Next Stage
- Shared utilities should export typed error factory functions consumable by both apps.
- OpenAPI documentation should be auto-generated from existing Fastify route schemas where practical.
- Shared package must be listed as a workspace dependency in both `apps/backend` and `apps/frontend` package.json files.
