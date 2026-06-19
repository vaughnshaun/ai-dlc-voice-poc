# Performance Test Instructions

## Purpose
Validate response behavior for generation endpoints and ensure local environment performance aligns with V1 expectations.

## Performance Requirements (V1 Baseline)
- Script preview API p95 response target (local baseline): <= 5000 ms plus provider latency variance
- Audio generation API p95 response target (local baseline): <= 120000 ms for longer audio jobs
- Script-derivation and validation overhead target: <= 100 ms above equivalent static-tone audio submission for locally submitted drafts
- Analysis upload API p95 response target (local baseline): <= 2000 ms for small local files
- Analysis transcription job completion target (provider-backed baseline): <= 300000 ms
- Analysis question job completion target (provider-backed baseline): <= 120000 ms
- Error rate under normal local load: < 1%
- Concurrent request baseline for local validation: 5-10 concurrent requests

## Setup Performance Test Environment

### 1. Prepare Environment
```bash
npm install
export PORT=4000
npm run dev:backend
```

### 2. Optional Frontend Runtime
```bash
export VITE_API_URL=http://localhost:4000
npm run dev:frontend
```

## Run Performance Tests

### 1. Lightweight API Load Test with curl
```bash
for i in {1..20}; do
  curl -s -o /dev/null -w "script_job_%{http_code} %{time_total}\n" \
    -X POST http://localhost:4000/api/generation/script-jobs \
    -H "content-type: application/json" \
    -d '{"prompt":"Local perf probe conversation between two people.","conversationLength":"short"}'
done
```

### 2. Concurrent Request Probe
```bash
seq 1 10 | xargs -I{} -P5 curl -s -o /dev/null -w "req{}_%{http_code} %{time_total}\n" \
  -X POST http://localhost:4000/api/generation/script-jobs \
  -H "content-type: application/json" \
  -d '{"prompt":"Concurrent perf probe conversation between two speakers.","conversationLength":"short"}'
```

### 3. Script-Authoritative Audio Submission Probe
```bash
SCRIPT=$'Speaker A: Thanks for taking the call.\nSpeaker B: Happy to help.\nSpeaker A: I am getting frustrated.\nSpeaker B: Let me fix that right now.'
REVISION_ID=$(node -e "const fs=require('node:fs'); const script=process.argv[1]; let hash=0; for (const ch of script.trim()) hash=(hash*31+ch.charCodeAt(0))>>>0; console.log(\`rev-\${hash.toString(16).padStart(8,'0')}-\${script.trim().length}\`)" "$SCRIPT")
curl -s -o /dev/null -w "audio_job_%{http_code} %{time_total}\n" \
  -X POST http://localhost:4000/api/generation/audio-jobs \
  -H "content-type: application/json" \
  -d "{\"scriptId\":\"00000000-0000-4000-8000-000000000001\",\"revisionId\":\"$REVISION_ID\",\"script\":\"${SCRIPT//$'\n'/\\n}\",\"audioFormat\":\"wav\"}"
```

### 4. Analysis Upload Probe
```bash
AUDIO_BASE64=$(printf "Customer: delayed shipment\nAgent: I can help." | base64)
for i in {1..10}; do
  curl -s -o /dev/null -w "analysis_upload_%{http_code} %{time_total}\n" \
    -X POST http://localhost:4000/api/analysis/upload-jobs \
    -H "content-type: application/json" \
    -d "{\"fileName\":\"probe.wav\",\"mimeType\":\"audio/wav\",\"sizeBytes\":42,\"fileContentBase64\":\"$AUDIO_BASE64\"}"
done
```

### 5. Analyze Results
- Capture average and p95 from collected timings.
- Confirm error rate and timeout behavior remain within baseline.
- Compare script-derivation audio submission latency against a same-size request whose script carries fewer expressive shifts.
- Record findings in build-and-test-summary.md when executing formal perf runs.

## Optimization Guidance
If targets are not met:
1. Inspect backend provider timeouts and retry policy.
2. Profile request validation and orchestration path.
3. Reduce prompt/audio size to isolate provider effects from local orchestration effects.
4. Re-run load probes after changes.
