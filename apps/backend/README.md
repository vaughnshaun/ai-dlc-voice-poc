# Backend

The backend is a Fastify service that exposes:

- Generation APIs under `/api/generation/*`
- Analysis APIs under `/api/analysis/*`
- Swagger UI under `/docs`

## Environment

- `OPENAI_API_KEY`: required for runtime generation, transcription, and analysis calls
- `GENERATION_API_KEY`: optional API key guard for local demos
- `PORT`: backend port, defaults to `4000`
- `CORS_ALLOW_ALL` and `CORS_ORIGIN`: local browser access controls

## Development

- `npm --workspace @voice-metrics/backend run dev`
- `npm --workspace @voice-metrics/backend run test`
