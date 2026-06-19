# NFR Design Patterns - Shared Infrastructure Unit

## Scope
This document maps NFR requirements into concrete implementation patterns for the Shared Infrastructure Unit.

## Pattern Catalog

### NFRD-ERR-01 Shared Error Factory
Purpose:
- Enforce the standard error shape across all backend endpoints.

Design:
- A createApiError factory function produces error objects with status, code, message, requestId, and retryable fields.
- Factory is defined in shared utilities and imported by both feature units.
- Error codes are defined in a shared taxonomy to prevent string drift.

Controls:
- No raw error objects should reach API response boundaries.
- All provider, validation, and internal errors are mapped through the factory before serialization.

### NFRD-ERR-02 Retryability Classification
Purpose:
- Accurately signal to clients whether a retry is reasonable.

Design:
- Retryability is determined by error classification, not caller assumption.
- Transient provider errors (network timeout, rate limit, 503) set retryable: true.
- Permanent errors (validation failure, unsupported format, 4xx policy rejection) set retryable: false.

Controls:
- Classification rules are centralized and reused across feature units.
- Frontend uses retryable field to show or hide retry affordances.

### NFRD-ERR-03 Request Identity
Purpose:
- Support debugging and user support reference.

Design:
- Each incoming request is assigned a requestId at the transport layer.
- requestId is included in all error responses and internal log events.

Controls:
- requestId is generated per request, not reused.
- requestId is safe to expose to end users.

## Retry Policy Pattern

### NFRD-RTY-01 User-Triggered Retry Only
Purpose:
- Keep V1 retry control flow simple and predictable.

Design:
- No automatic retry chains at the API layer.
- Clients receive error responses with retryable flag.
- UI presents retry action when retryable is true.

Controls:
- Feature units may wrap individual provider calls with a single transient-network retry internally; this is distinct from API-layer retry chains.
- No multi-hop or cascading auto-retry is introduced.

## Documentation Patterns

### NFRD-DOC-01 OpenAPI Generation
Purpose:
- Provide accurate, maintainable API documentation from source.

Design:
- Fastify route schemas are the source of truth for API shape.
- OpenAPI spec is generated from route schemas rather than maintained by hand.
- Generated spec is committed to the repository.

Controls:
- Spec regeneration should be part of the build or CI step where practical.

### NFRD-DOC-02 Developer Onboarding Bundle
Purpose:
- Ensure any developer can set up and run the workspace from scratch.

Design:
- README includes step-by-step setup with prerequisites, clone, install, environment variable configuration, run commands, and expected URLs.
- `.env.example` lists all required and optional variables with placeholder values and brief comments.
- Troubleshooting section covers API key issues, port conflicts, and provider timeout scenarios.
- API key setup section explains where to obtain keys for each required provider.

## Test Quality Patterns

### NFRD-TST-01 Coverage Gate Enforcement
Purpose:
- Prevent shared utility regressions from reaching feature units.

Design:
- Vitest coverage is configured with a threshold for shared package business logic.
- Coverage gate fails the test run when thresholds are not met.
- Threshold: 80% line coverage for core shared utilities.

Controls:
- Coverage threshold is configured in the Vitest configuration file.
- Threshold applies to the shared utilities package; feature-unit coverage is managed separately.

### NFRD-TST-02 TDD Discipline
Purpose:
- Ensure new shared behavior is defined by tests before implementation.

Design:
- All new shared utility code follows red-green-refactor TDD cycle.
- PR review should verify test additions accompany implementation changes.

Controls:
- Failing tests first is the entry condition for all new shared utility behavior.

### NFRD-TST-03 Property-Based Testing for Shared Utilities
Purpose:
- Validate serialization and error normalization invariants through automated exploration.

Design:
- fast-check generators produce arbitrary error inputs.
- Property tests assert the error factory always returns a well-formed shape.
- Serialization round-trip tests assert that error payloads survive JSON encode/decode without data loss.

Controls:
- fast-check seeds are logged for reproducibility (PBT-08).
- Tests use domain-specific generators for error codes and messages (PBT-07).

## Observability Pattern

### NFRD-OBS-01 Console Error Logging Baseline
Purpose:
- Provide minimal shared logging utility with low implementation overhead.

Design:
- Shared logError utility emits console error output with requestId and operation context.
- Both feature units import and use the shared logger rather than raw console.error.

Controls:
- Sensitive values excluded from log output.
- Log format is human-readable in V1.

## Pattern-to-NFR Traceability

- NFR-ERR-01: NFRD-ERR-01
- NFR-ERR-02: NFRD-ERR-01
- NFR-ERR-03: NFRD-ERR-03
- NFR-RTY-01: NFRD-RTY-01
- NFR-RTY-02: NFRD-ERR-02
- NFR-DOC-01: NFRD-DOC-01, NFRD-DOC-02
- NFR-DOC-02: NFRD-DOC-02
- NFR-TST-01: NFRD-TST-01
- NFR-TST-02: NFRD-TST-01
- NFR-TST-03: NFRD-TST-02
- NFR-SHR-01: NFRD-ERR-01, NFRD-RTY-01, NFRD-OBS-01
- NFR-SHR-02: NFRD-ERR-02
- NFR-OPS-01: NFRD-OBS-01
