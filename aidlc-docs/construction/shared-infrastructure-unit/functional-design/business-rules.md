# Business Rules - Shared Infrastructure Unit

## Rule Categories
- Error normalization rules
- Retry and recovery rules
- Documentation rules
- Test stack and coverage rules
- Shared utility placement rules

## Error Normalization Rules

### BR-ERR-01 Standard Error Shape
Standardized backend error responses must expose:
- status
- code
- message
- requestId
- retryable

### BR-ERR-02 Safe User Messaging
User-facing messages must be clear and must not expose stack traces or internal implementation details.

### BR-ERR-03 Request Identity
Each standardized error should include a request identifier for support and debugging.

## Retry and Recovery Rules

### BR-RTY-01 User-Triggered Retry Default
Shared retry behavior defaults to user-triggered retry unless a specific flow defines a limited internal retry step.

### BR-RTY-02 No Broad Auto-Retry
V1 should not introduce broad automatic retry chains across the stack.

### BR-RTY-03 Retryability Flag
The error response should indicate whether retry is reasonable.

## Documentation Rules

### BR-DOC-01 Required Documentation Set
V1 documentation must include:
- OpenAPI or equivalent API documentation
- README or quickstart guidance
- `.env.example`
- troubleshooting notes

### BR-DOC-02 Local Setup Guidance
Setup documentation must explain how to configure environment variables and run the workspace locally.

## Test Stack and Coverage Rules

### BR-TST-01 Vitest Remains Standard
The workspace test standard remains Vitest, with React Testing Library for frontend component behavior.

### BR-TST-02 Coverage Target
Core business logic should meet the agreed coverage threshold and be treated as a quality gate.

### BR-TST-03 TDD Workflow
Tests are written before implementation for new behavior.

## Shared Utility Placement Rules

### BR-SHR-01 Shared Utilities Centralized
Shared error and retry helpers should live in common utilities reused by both applications.

### BR-SHR-02 Avoid Duplicate Policy Logic
Policy behavior should not drift between backend and frontend copies.

## Error Handling Rules

### BR-ERR-04 Generic Fallback
If an error cannot be classified, return a safe generic error with a support-friendly message.

### BR-ERR-05 Retry Messages Must Be Actionable
When retryable is true, the user-facing message should explain what action to take next.

## Priority and Conflict Resolution
1. Safety and user clarity override internal detail exposure.
2. Shared utility reuse overrides ad hoc duplication.
3. Documentation completeness overrides partial setup guidance.
