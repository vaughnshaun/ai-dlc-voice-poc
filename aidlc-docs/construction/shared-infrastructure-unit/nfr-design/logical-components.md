# Logical Components - NFR Design - Shared Infrastructure Unit

## Scope
Defines logical non-functional components and their responsibilities for implementing NFR design patterns in the Shared Infrastructure Unit.

## Component Inventory

### LC-01 Error Factory
Responsibilities:
- Produce standardized API error objects with status, code, message, requestId, and retryable fields.
- Serve as the single normalization point for all error types in both feature units.

Interfaces:
- createApiError(code, message, requestId, options)

Depends on:
- Error code taxonomy
- Retryability classifier

### LC-02 Error Code Taxonomy
Responsibilities:
- Define all valid error codes as typed constants.
- Prevent string drift between feature units.

Interfaces:
- ErrorCode enum / typed constant map

Depends on:
- Nothing (leaf module)

### LC-03 Retryability Classifier
Responsibilities:
- Accept a raw or normalized error and determine whether a client retry is reasonable.
- Return retryable: true for transient network/provider errors; false for permanent failures.

Interfaces:
- isRetryable(error)

Depends on:
- Error classification rules

### LC-04 Request ID Generator
Responsibilities:
- Generate a unique request ID per incoming HTTP request.
- Attach request ID to request context for downstream logging and error response inclusion.

Interfaces:
- generateRequestId()

Depends on:
- UUID or equivalent utility

### LC-05 Shared Logger
Responsibilities:
- Emit console error-level logs from both feature unit routes and services.
- Include requestId and operation context in each log event.

Interfaces:
- logError(event, context)

Depends on:
- Application logging sink (console in V1)

### LC-06 OpenAPI Generator
Responsibilities:
- Produce OpenAPI spec from Fastify route schemas.
- Committed spec serves as the V1 API reference document.

Interfaces:
- generateSpec(fastifyApp)

Depends on:
- Fastify route registrations
- Fastify Swagger or equivalent plugin

### LC-07 Documentation Bundle
Responsibilities:
- Maintain README with step-by-step setup, environment variable instructions, run commands, API key setup examples, and troubleshooting section.
- Maintain `.env.example` with all required and optional variables.

Interfaces:
- Static files: README.md, .env.example, docs/troubleshooting.md

Depends on:
- Repository root structure

### LC-08 Vitest Coverage Configuration
Responsibilities:
- Enforce 80%+ line coverage gate for core shared utility modules.
- Fail the test run when thresholds are not met.

Interfaces:
- vitest.config.ts coverage thresholds

Depends on:
- Vitest configuration API

### LC-09 Property-Based Test Suite (Shared Utilities)
Responsibilities:
- Validate error factory invariants using fast-check generators.
- Validate serialization round-trips for error payloads.
- Log fast-check seeds for reproducibility.

Interfaces:
- Test files under shared package test directory

Depends on:
- fast-check
- Error Factory (LC-01)
- Error Code Taxonomy (LC-02)

## Interaction Flow

1. Incoming request hits transport layer; Request ID Generator attaches requestId to context.
2. Route or service encounters an error; Error Factory creates a standardized payload using Retryability Classifier and Error Code Taxonomy.
3. Shared Logger emits an error log event with requestId and failure context.
4. Standardized error response is returned to client.
5. Client reads retryable field to decide whether to surface a retry affordance.
6. OpenAPI Generator publishes the API spec from route schemas.
7. Documentation Bundle provides setup and onboarding reference.
8. Vitest Coverage Configuration enforces 80%+ gate on shared utility test runs.
9. Property-Based Test Suite validates error factory and serialization invariants on every test run.

## Deployment and Runtime Notes
- Shared components are library modules imported by both feature unit apps.
- No additional runtime process or service is introduced.
- Coverage enforcement runs as part of the existing `npm test` workspace command.

## Design Decisions Captured
- Single error factory; no duplicate normalization logic in feature units.
- Retryability is classified centrally, not assumed by callers.
- OpenAPI generated from Fastify schemas rather than maintained manually.
- Coverage gate is blocking (not advisory).
- PBT covers error factory invariants and serialization round-trips.
