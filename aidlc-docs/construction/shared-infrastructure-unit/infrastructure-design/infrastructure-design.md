# Infrastructure Design - Shared Infrastructure Unit

## Scope
This document maps the approved functional and NFR design for the Shared Infrastructure Unit to concrete V1 infrastructure.

## Deployment Context
- Shared infrastructure components are library modules, not standalone runtime services.
- No additional process, container, or deployment target is introduced by this unit.
- All shared components run within the existing frontend and backend processes.

## Service Mapping

### Shared Utilities Package
- Package type: npm workspace library (`packages/shared` or equivalent).
- Role: export error factory, error taxonomy, retryability classifier, request ID generator, shared logger.
- Consumed by: both `apps/backend` and `apps/frontend`.
- Deployment: bundled into consuming apps; no standalone deployment.

### OpenAPI Documentation
- Generation: produced from Fastify route schemas using a Fastify Swagger plugin.
- Output: committed OpenAPI JSON/YAML spec file in repository.
- Distribution: static file served from backend or hosted on repo for developer reference.

### Documentation Bundle
- Location: repository root and docs directory.
- Files: README.md, .env.example, docs/troubleshooting.md.
- Distribution: version-controlled static files; no build or deploy step required.

## Compute Infrastructure Design
- No standalone runtime process introduced by shared infrastructure.
- Shared package code executes within the importing app's process.

## Storage Infrastructure Design
- No dedicated storage layer required by shared infrastructure.
- Documentation files are stored in the repository.

## Messaging Infrastructure Design
- No messaging infrastructure required by shared infrastructure.

## Networking Infrastructure Design
- No dedicated networking or API boundary required by shared infrastructure.
- Shared error responses are served through the existing backend process.

## Security and Secret Management
- No additional security hardening introduced in V1.
- Shared logger excludes sensitive values from output.
- `.env.example` documents required variable names without real values.

## Monitoring and Operations
- Logging sink: shared logger writes to stdout/console.
- Coverage gate runs as part of existing `npm test` workspace command.
- No dedicated monitoring tooling for shared infrastructure.

## Test Infrastructure Design
- Vitest coverage threshold configured in `packages/shared/vitest.config.ts` (or equivalent).
- Property-based tests using fast-check are co-located with shared utility tests.
- Tests run as part of existing workspace test script.

## Non-Functional Alignment
- Centralized error factory prevents shape drift across feature units.
- Shared logger keeps observability consistent without per-unit reimplementation.
- Coverage gate enforces quality baseline before integration with feature units.

## Deferred Items (Out of V1 Scope)
- Secrets manager integration for API key storage.
- Structured log aggregation and external logging platform.
- API portal or hosted developer docs site.
- Automated OpenAPI diff or contract-breaking change detection.
