# Frontend

The frontend is a small Vite/React client with two hash-based views:

- `#generation`: prompt-to-preview-to-audio workflow
- `#analysis`: upload-to-transcript-to-metrics workflow

## Development

- `npm --workspace @voice-metrics/frontend run dev`
- `npm --workspace @voice-metrics/frontend run test`

Set `VITE_API_URL` in `.env` if your backend runs somewhere other than `http://localhost:4000`.
