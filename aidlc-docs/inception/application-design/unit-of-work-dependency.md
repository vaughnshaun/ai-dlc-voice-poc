# Unit of Work Dependencies

## Dependency Overview
The approved decomposition creates feature units that depend on a shared infrastructure unit, while deployment remains a separate frontend application and backend application.

## Dependency Matrix
| From Unit | To Unit | Dependency Type | Integration Pattern | Rationale |
|---|---|---|---|---|
| Generation Flow Unit | Shared Infrastructure Unit | Required | Shared libraries and typed contracts at build/runtime | Generation depends on validation, error mapping, cost estimation, provider config, and observability |
| Analysis Flow Unit | Shared Infrastructure Unit | Required | Shared libraries and typed contracts at build/runtime | Analysis depends on the same cross-cutting capabilities and schemas |
| Generation Flow Unit | Analysis Flow Unit | None for V1 core delivery | N/A | Flows are independently deliverable in V1 and should not directly couple |
| Analysis Flow Unit | Generation Flow Unit | None for V1 core delivery | N/A | Analysis should not require generation services to operate |
| Frontend Deployable | Backend Deployable | Required | HTTP/REST API | Frontend invokes generation and analysis endpoints exposed by backend |

## Logical Integration Patterns
### Frontend to Backend
- Pattern: HTTP/REST
- Scope: all user-triggered operations for generation and analysis
- Contract model: shared typed request/response schemas

### Feature Unit to Shared Infrastructure Unit
- Pattern: internal library/module dependency
- Scope: validation, schema sharing, error mapping, cost estimation, config, observability, logging
- Constraint: shared unit exposes reusable primitives only; it does not own feature workflows

### Inter-Feature Relationship
- Pattern: no direct runtime dependency in V1
- Constraint: any common capability must move into the Shared Infrastructure Unit instead of feature-to-feature calls

## Dependency Sequencing
Recommended implementation order:
1. Shared Infrastructure Unit baseline
2. Generation Flow Unit and Analysis Flow Unit can proceed in parallel once shared contracts/utilities exist
3. Frontend integration work inside each feature unit consumes backend APIs as they stabilize

## Parallelism Notes
- Generation and Analysis can be developed in parallel after shared foundations are in place.
- Shared Infrastructure is the primary prerequisite for parallel feature work.
- REST integration points should be contract-first to reduce coordination overhead.

## Boundary Validation
- No circular dependencies between feature units.
- Shared infrastructure is a one-way dependency target.
- Provider adapters remain feature-owned, avoiding an oversized integration hub.
