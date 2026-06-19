# Frontend Components - Shared Infrastructure Unit

## Scope
Defines cross-cutting UI support behavior for shared errors, retries, and developer-facing documentation surfaces.

## Component Hierarchy
- `SharedErrorBanner`
- `RetryActionPanel`
- `DocumentationLinksPanel`
- `EnvironmentSetupHint`
- `TestGuidancePanel`

## Component Responsibilities

### SharedErrorBanner
- Displays normalized backend errors.
- Shows retryable state and request identifier.

### RetryActionPanel
- Presents user-triggered retry actions.
- Keeps retry affordances consistent across feature units.

### DocumentationLinksPanel
- Points developers to API docs, setup instructions, and troubleshooting notes.
- Surfaces the required V1 documentation bundle.

### EnvironmentSetupHint
- Summarizes how environment variables and provider keys should be configured.
- Reinforces `.env.example` usage.

### TestGuidancePanel
- Summarizes the test stack, TDD expectation, and coverage target.
- Helps developers understand the workspace baseline quickly.

## Frontend State Model
### Local UI State
- `errorData`
- `isRetrying`
- `requestId`
- `documentationLinks`
- `setupHints`
- `testGuidance`

## Interaction Flow
1. Backend returns a normalized error payload.
2. UI renders a safe banner with retry information.
3. User may trigger a retry when the payload is marked retryable.
4. Developer documentation links and setup hints remain visible in supporting surfaces.
5. Test guidance is available for contributor reference.

## UX Behavior Rules
- Error messages should be actionable and not alarming.
- Request ID should be visible for support use.
- Retry actions should be explicit and user initiated.
- Documentation and test guidance should be easy to find in the workspace.
