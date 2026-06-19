# Unit of Work Plan

## Objective
Decompose Voice Metrics V1 into logical units of work, establishing boundaries, dependencies, and story assignments for team-based implementation.

## Context Snapshot
- Source artifacts reviewed: requirements, user stories, personas, application design
- Product scope: Greenfield V1 with Generation flow, Analysis flow, shared infrastructure
- Architecture shape: Feature-first groups (Generation, Analysis, Shared) with layered internals
- Deployment model: TBD (single deployment vs. multiple deployable units)

## Planning Checklist
- [x] Analyze requirements, stories, and application design for decomposition guidance
- [x] Define mandatory unit of work artifacts
- [x] Create context-specific decomposition clarification questions
- [x] Store the unit of work plan in this document
- [x] Request user answers before generation
- [x] Collect all completed answers from this plan
- [x] Analyze answers for ambiguity or contradictions
- [x] Add mandatory follow-up questions if ambiguities exist
- [x] Generate unit of work artifacts
- [x] Validate unit boundaries and dependencies
- [x] Prepare approval prompt

## Mandatory Artifact Checklist
- [x] Generate unit-of-work.md with unit definitions, responsibilities, and code organization strategy
- [x] Generate unit-of-work-dependency.md with dependency matrix and integration patterns
- [x] Generate unit-of-work-story-map.md mapping all V1 stories to units

## Clarification Questions
Please answer each question by filling in the letter in the corresponding [Answer]: tag. If none of the options fit, choose Other and add your brief explanation.

### Question 1: Deployment Model
How should Voice Metrics V1 be organized for deployment?

A) Single monolithic deployment (Frontend + Backend as one deployable unit)
B) Two deployables: Frontend separately + Backend (API + all services) together
C) Three deployables: Frontend, Generation service, Analysis service
D) Multiple deployables: Frontend, separate services per feature group (Generation, Analysis, Shared infrastructure)
E) Other (describe after [Answer]:)

[Answer]: B

### Question 2: Unit Decomposition Strategy
If multi-unit, how should units be primarily organized?

A) By user flow/feature (Generation unit, Analysis unit, Shared infrastructure unit)
B) By technical layer (UI unit, API/services unit, adapters/integrations unit)
C) By business domain/persona (Developer-focused generation, Support-focused analysis)
D) By deployment/scaling requirements (lightweight frontend, resource-heavy LLM/TTS backend)
E) Other (describe after [Answer]:)

[Answer]: A

### Question 3: Shared Infrastructure Handling
How should shared cross-cutting components (validation, error mapping, cost estimation, config, observability) be handled?

A) Part of every unit (each unit imports and contains shared logic)
B) Single shared/infrastructure unit that other units depend on
C) Distributed library/package that units import at build time
D) Mix: some shared components in shared unit, others as libraries
E) Other (describe after [Answer]:)

[Answer]: B

### Question 4: Story Assignment Approach
How should user stories be assigned to units?

A) All stories in one unit until it makes sense to split
B) Stories grouped by primary feature (all generation stories in generation unit, all analysis in analysis unit)
C) Stories grouped by technical layer/component (frontend stories, API stories, service stories)
D) Mixed: some stories shared across units, some isolated to single units
E) Other (describe after [Answer]:)

[Answer]: B

### Question 5: Dependency Communication Pattern
For multi-unit scenarios, how should units communicate?

A) Direct function calls (backend units import each other as libraries)
B) HTTP/REST APIs between units (services communicate via REST)
C) Asynchronous messaging/events between units
D) Hybrid: REST for synchronous, events for asynchronous operations
E) Other (describe after [Answer]:)

[Answer]: B

### Question 6: Frontend Unit Scope
What should be included in the Frontend unit?

A) UI components and styling only; all API calls are mocked/stubbed during development
B) UI components, HTTP API client, and integration logic
C) UI components, full business logic duplicated from backend (for offline/progressive scenarios)
D) UI components plus lightweight orchestration of backend API calls
E) Other (describe after [Answer]:)

[Answer]: B

### Question 7: Code Organization Model (Greenfield)
How should the codebase be organized across units?

A) Monorepo with separate directories per unit (frontend/, backend-generation/, backend-analysis/, shared/)
B) Single repository with all code in one directory (minimal structure for POC)
C) Separate repositories per unit (frontend repo, generation-service repo, etc.)
D) Hybrid: monorepo structure but single-deployment packaging
E) Other (describe after [Answer]:)

[Answer]: A

### Question 8: Team/Ownership Boundaries
Should unit boundaries align with team/ownership structure?

A) Yes, each unit should have a clear owner and team
B) No, unit boundaries should be purely technical; teams span multiple units
C) Not applicable for V1 (single team/person, unit boundaries are purely logical)
D) Depends on team size and structure (provide details after [Answer]:)
E) Other (describe after [Answer]:)

[Answer]: A

### Question 9: Shared Library/Infrastructure Unit
If creating a shared infrastructure unit, what should it contain?

A) Shared types/schemas only (DTOs, constants)
B) Shared types + validation + error mapping
C) Shared types + validation + error mapping + cost estimation + config management
D) All shared concerns from Application Design: validation, errors, cost, config, observability, logging
E) Other (describe after [Answer]:)

[Answer]: D

### Question 10: Provider Adapter Ownership
Should provider adapters (LLM, TTS, STT) be:

A) Part of the service that uses them (LLM adapter in Generation service, STT adapter in Analysis service)
B) Consolidated into a single adapters/integrations unit
C) Part of a shared infrastructure unit
D) Distributed as libraries that services import
E) Other (describe after [Answer]:)

[Answer]: A

## Notes
- Detailed business rules and technical implementation decisions are deferred to Functional Design.
- This stage establishes unit boundaries and story mappings only.
- Code organization details for greenfield projects should be explicit (directory structure, module naming).
