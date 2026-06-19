# Build Instructions

## Prerequisites
- Build Tool: npm 11.5.1 with Node.js v24.7.0 verified in this workspace
- Dependencies: workspace dependencies from root package-lock.json
- Environment Variables:
  - PORT (optional, default 4000)
  - GENERATION_API_KEY (optional for local dev; required when API key middleware is enabled)
  - VITE_API_URL (optional for frontend dev/build, default http://localhost:4000)
  - OPENAI_API_KEY (required for real provider-backed generation, transcription, and analysis)
  - GENERATION_MODEL (optional, default gpt-4o-mini)
  - TTS_MODEL (optional, default gpt-4o-mini-tts)
  - VOICE_PRIMARY / VOICE_SECONDARY (optional voice selection hints)
  - STT_PROVIDER (optional, default openai-whisper)
  - ANALYSIS_MODEL (optional, default gpt-4o)
  - WHISPER_TIMEOUT_MS (optional, default 300000)
  - ANALYSIS_TIMEOUT_MS (optional, default 120000)
  - GENERATION_TIMEOUT_MS (optional, default 30000)
  - TTS_TIMEOUT_MS (optional, default 120000)
- System Requirements: macOS/Linux/Windows with terminal access and internet for initial dependency install

## Build Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Optional Environment Configuration
```bash
cp .env.example .env
export PORT=4000
export VITE_API_URL=http://localhost:4000
# export GENERATION_API_KEY=your-local-key
# export OPENAI_API_KEY=your-openai-key
# export GENERATION_MODEL=gpt-4o-mini
# export TTS_MODEL=gpt-4o-mini-tts
# export STT_PROVIDER=openai-whisper
# export ANALYSIS_MODEL=gpt-4o
```

### 3. Build All Units
```bash
npm run build
```

### 4. Verify Build Success
- Expected Output: contracts, backend, and frontend builds complete with no TypeScript errors.
- Build Artifacts:
  - packages/contracts/dist
  - apps/backend/dist
  - apps/frontend/dist
  - apps/backend/docs/openapi.json
- Frontend artifact example:
  - apps/frontend/dist/index.html
  - apps/frontend/dist/assets/index-*.css
  - apps/frontend/dist/assets/index-*.js

## Troubleshooting

### Build Fails with Dependency Errors
- Cause: missing or stale node_modules, lockfile drift, network interruption.
- Solution:
  1. Run npm install again at workspace root.
  2. If needed, remove node_modules and reinstall.
  3. Re-run npm run build.

### Build Fails with TypeScript Errors
- Cause: type contract drift across workspaces or missing ambient types.
- Solution:
  1. Build contracts first via npm run build -w @voice-metrics/contracts.
  2. Check frontend tsconfig includes vite/client for import.meta.env usage.
  3. Re-run npm run build.

### Build Fails with Provider Configuration Errors at Runtime
- Cause: `OPENAI_API_KEY` or related provider env vars are unset.
- Solution:
  1. Copy `.env.example` to `.env`.
  2. Set `OPENAI_API_KEY`.
  3. Restart backend and rerun the runtime validation steps.

### Build Fails After Dependency Updates
- Cause: package-lock and workspace package manifests are out of sync.
- Solution:
  1. Run npm install from the repository root.
  2. Confirm package-lock.json changes are included.
  3. Re-run npm run build.
