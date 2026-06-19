# File Manifest - Generation Flow Unit

## Modified for GEN-05B

### Contracts
- `packages/contracts/src/index.ts`
- `packages/contracts/src/generation/types.ts`
- `packages/contracts/src/generation/derivation.ts` (new shared deterministic derivation helper)

### Backend
- `apps/backend/src/features/generation/entities.ts`
- `apps/backend/src/features/generation/script-format.ts`
- `apps/backend/src/features/generation/validators.ts`
- `apps/backend/src/features/generation/job-coordinator.ts`

### Frontend
- `apps/frontend/src/features/generation/GenerationPage.tsx`

### Tests
- `apps/backend/src/test/validators.test.ts`
- `apps/backend/src/test/pbt.generation.test.ts`
- `apps/frontend/src/test/GenerationPage.test.tsx`
