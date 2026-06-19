# Deployment Architecture - Shared Infrastructure Unit

## Topology Summary
Shared infrastructure has no standalone runtime topology. All components are library modules that execute within the existing frontend and backend processes.

## Runtime Nodes

### Node 1: Frontend Process (consumer)
- Imports: shared error utilities, shared logger.
- Role: render normalized error banners and retry affordances using shared error shape.

### Node 2: Backend Process (consumer)
- Imports: error factory, error taxonomy, retryability classifier, request ID generator, shared logger.
- Role: normalize all error responses; attach request IDs; log errors with context.

### Node 3: Shared Utilities Package (library)
- Type: npm workspace library (no runtime process).
- Role: export all shared cross-cutting utilities.
- Consumed by: both Node 1 and Node 2.

### Node 4: OpenAPI Spec (static artifact)
- Type: committed JSON/YAML file.
- Generation: Fastify Swagger plugin during development or build.
- Distribution: repository static file; optionally served by backend at a `/docs` route.

### Node 5: Documentation Bundle (static files)
- Type: Markdown files at repository root and docs directory.
- Role: developer onboarding, setup, API reference, troubleshooting.

## Request Flows

### Error Normalization Flow
1. Route or service encounters an error (validation, provider, internal).
2. Error Factory creates standardized payload: status, code, message, requestId, retryable.
3. Retryability Classifier sets retryable field based on error class.
4. Shared Logger emits error event with requestId and context.
5. Backend returns normalized error response to frontend.
6. Frontend reads retryable field and conditionally renders retry affordance.

### Request ID Flow
1. Incoming request enters backend transport layer.
2. Request ID Generator creates a UUID and attaches it to request context.
3. All downstream error responses and log events include the requestId.

### Documentation Generation Flow
1. Developer runs OpenAPI generation step (or build step triggers it).
2. Fastify Swagger plugin reads route schema registrations.
3. Spec file is written to repository; developer commits updated spec.

## Deployment Constraints
- No additional process startup or port allocation required.
- Shared package is resolved via npm workspace protocol at install time.
- Documentation bundle is static; no build pipeline required.
- Coverage gate enforces quality baseline within existing test command.

## Configuration Model
- Shared package has no runtime configuration of its own.
- `.env.example` documents variables for consuming apps.

## Reliability and Failure Boundaries
- Error factory has no external dependencies; it cannot fail independently.
- Coverage gate failure is a build-time concern, not a runtime failure.
- Documentation gaps surface at developer onboarding time, not at runtime.

## Future Evolution Path
- Add structured JSON logging adapter behind shared logger interface.
- Add external secrets manager integration for API keys.
- Host generated API docs on a developer portal.
- Add automated OpenAPI diff in CI to detect breaking contract changes.
- Add shared telemetry hooks for distributed tracing in later phases.
