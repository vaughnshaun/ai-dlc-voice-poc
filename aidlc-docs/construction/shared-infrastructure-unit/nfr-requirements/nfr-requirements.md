# NFR Requirements - Shared Infrastructure Unit

## Scope
This document defines non-functional requirements for INFRA-01 through INFRA-03, based on completed NFR plan answers.

## Operating Profile
- Applies cross-cutting requirements to both feature units.
- Shared infrastructure must not introduce its own runtime latency or availability constraints beyond what the feature units already require.

## Error Handling Requirements

### NFR-ERR-01 Standard Error Shape
- All backend error responses must expose: status, code, message, requestId, retryable.
- The shape must be consistent across all endpoints in both feature units.

### NFR-ERR-02 Safe User Messaging
- Error responses must not expose stack traces or internal implementation detail to end users.
- User-facing messages must be clear and actionable.

### NFR-ERR-03 Retryability Indication
- The retryable field must accurately reflect whether a user retry is reasonable.

## Retry and Recovery Requirements

### NFR-RTY-01 User-Triggered Retry Default
- Shared retry policy defaults to user-triggered retry only.
- No broad automatic retry chains are permitted in V1.

### NFR-RTY-02 Retryability Flag Accuracy
- The retryable field must be set consistently across all provider error paths.

## Documentation Requirements

### NFR-DOC-01 Required V1 Documentation Bundle
- The following documentation must be present before V1 is considered complete:
  - OpenAPI or equivalent API documentation
  - README with quickstart guidance
  - `.env.example` with all required and optional variable names
  - Troubleshooting guide

### NFR-DOC-02 Developer Setup Completeness
- Local setup documentation must include step-by-step instructions with environment variable setup, run commands, provider API key guidance, and troubleshooting examples.
- This covers both the B and C expectations from the approved NFR plan: detailed steps and practical API-key examples.

## Test Stack and Coverage Requirements

### NFR-TST-01 Test Framework Standard
- Vitest remains the standard test runner for backend and shared packages.
- React Testing Library remains the standard for frontend component tests.

### NFR-TST-02 Coverage Gate
- Core business logic in shared utilities must meet at least 80 percent line coverage.
- The coverage target is treated as a blocking quality gate.

### NFR-TST-03 TDD Requirement
- Tests must be written before implementation for all new shared infrastructure behavior.
- This is a mandatory requirement for the shared unit.

## Shared Utility Requirements

### NFR-SHR-01 Centralized Error and Retry Helpers
- Shared error normalization and retry policy helpers must live in a common utility package.
- Both feature units must consume these shared utilities rather than maintaining local copies.

### NFR-SHR-02 No Policy Drift
- Shared policy behavior must not diverge between backend and frontend or between feature units.

## Observability Requirements

### NFR-OPS-01 Logging Baseline
- Console logging is sufficient for V1.
- Structured logging, external error tracking, and distributed tracing are out of scope for V1.

## Security Requirements

### NFR-SEC-01 Lightweight V1 Posture
- No additional security hardening is required at the shared infrastructure layer in V1.
- Security Baseline extension remains disabled as confirmed in `aidlc-docs/aidlc-state.md`.

## Constraints and Out-of-Scope Notes
- Database-backed audit logging, access control, and secrets management are deferred to V2.
- PDF export, advanced observability, and distributed session state are deferred.
