# Domain Entities - Shared Infrastructure Unit

## Modeling Approach
Shared infrastructure is modeled as reusable policy and support entities rather than feature-specific business objects.

## Entity: StandardError
Purpose:
- Represent the normalized error payload returned to clients.

Attributes:
- `status`
- `code`
- `message`
- `requestId`
- `retryable`

Constraints:
- Must be safe for end users.
- Must be consistent across backend endpoints.

## Entity: RetryDecision
Purpose:
- Represent the result of evaluating whether a failure should be retried.

Attributes:
- `retryId`
- `isRetryable`
- `attemptCount`
- `backoffMs`
- `reason`

Constraints:
- Retry behavior remains limited and explicit in V1.

## Entity: DocumentationBundle
Purpose:
- Capture the required setup and reference documentation artifacts.

Attributes:
- `bundleId`
- `apiDocsPath`
- `readmePath`
- `envExamplePath`
- `troubleshootingPath`
- `generatedAt`

Constraints:
- Documentation bundle is complete only when all required deliverables exist.

## Entity: TestStandard
Purpose:
- Represent the accepted testing baseline for the workspace.

Attributes:
- `standardId`
- `backendFramework`
- `frontendFramework`
- `coverageTarget`
- `tddRequired`

Constraints:
- Must align with the existing Vitest and React Testing Library stack.

## Entity: SharedUtilityPackage
Purpose:
- Represent reusable helper logic shared between apps.

Attributes:
- `packageId`
- `utilityName`
- `ownerPackage`
- `usageScope`
- `versionTag`

Constraints:
- Shared utilities should prevent drift between feature units.

## Relationships
- `StandardError` is produced from raw errors.
- `RetryDecision` is evaluated before a retry step.
- `DocumentationBundle` supports developer onboarding and runbook behavior.
- `TestStandard` governs both app packages.
- `SharedUtilityPackage` is referenced by both feature units.
