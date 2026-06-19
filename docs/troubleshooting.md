# Troubleshooting

## API Key Errors

If backend requests return `UNAUTHORIZED`, check whether `GENERATION_API_KEY` is set in `.env`. When it is set, clients must send `x-api-key` with the same value.

## Port Conflicts

The backend defaults to port `4000` and the frontend defaults to Vite's port `5173`. Change `PORT` or stop the process currently using the port.

## Browser CORS Errors

For local development, keep `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173`. To allow requests from any browser origin, set `CORS_ALLOW_ALL=true` in `.env` and restart the backend.

## Provider Timeouts

Script generation is budgeted for 30 seconds. Transcription is budgeted for 300 seconds. Transcript analysis is budgeted for 120 seconds. Audio generation is budgeted for 120 seconds. If provider-backed calls time out, retry after confirming the provider key and model variables.

## Low-Confidence Transcript Warnings

The analysis flow surfaces a warning when transcript confidence is low. Review the transcript before running final question analysis.

## File Size Limit Errors

Audio uploads are limited to 50 MB. Larger files return `FILE_TOO_LARGE`.

## Test Runner Setup

Run `npm install`, then `npm run test`. Backend property-based tests use `fast-check` with fixed seeds for reproducibility.
