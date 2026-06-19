# Analysis Flow Unit API Contract Summary

Implemented the planned REST surface:

- `POST /api/analysis/upload-jobs`
- `GET /api/analysis/upload-jobs/:jobId`
- `POST /api/analysis/transcription-jobs`
- `GET /api/analysis/transcription-jobs/:jobId`
- `POST /api/analysis/analysis-jobs`
- `GET /api/analysis/analysis-jobs/:jobId`
- `GET /api/analysis/analysis-jobs/:jobId/export`

The V1 upload endpoint accepts JSON with base64 file content to avoid adding multipart storage complexity in the local-first implementation.
