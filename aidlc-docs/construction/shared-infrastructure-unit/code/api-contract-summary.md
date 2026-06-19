# Shared Infrastructure API Contract Summary

- Standardized `ApiErrorBody` includes `status`, `code`, `message`, `requestId`, and `retryable`.
- Shared `JobStatus` and `RequestIdContext` live in `packages/contracts/src/shared/types.ts`.
- Analysis contract types live in `packages/contracts/src/analysis/types.ts`.
- Backend API documentation is available at `apps/backend/docs/openapi.json` and served by Swagger UI at `/docs`.
