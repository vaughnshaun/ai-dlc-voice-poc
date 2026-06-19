# Component Methods

## Method Contract Conventions
- Method signatures below use TypeScript-style notation for clarity.
- Request/response contracts are shared between frontend and backend and validated at runtime boundaries.
- Methods focus on interface contracts only; detailed business rules are deferred to Functional Design.

## Shared Types (High-Level)
```ts
type UUID = string;
type ISODateTime = string;

type Tone = "professional" | "casual" | "frustrated" | "sympathetic";
type Mood = "positive" | "neutral" | "negative" | "urgent";
type AudioFormat = "mp3" | "wav";
type SpeakerId = string;

type ToneMoodMarker = {
  markerId: UUID;
  speakerId: SpeakerId;
  startReference: {
    type: "turn" | "line" | "segment";
    value: string;
  };
  tone: Tone;
  mood: Mood;
  label?: string;
};

type ApiError = {
  code: string;
  message: string;
  retryable: boolean;
  correlationId: string;
};
```

## Generation Methods

### Generation Controller
```ts
generateScript(req: GenerateScriptRequest): Promise<GenerateScriptResponse | ApiError>;
generateAudio(req: GenerateAudioRequest): Promise<GenerateAudioResponse | ApiError>;
```

### Generation Orchestrator
```ts
generateScript(command: GenerateScriptCommand): Promise<GenerateScriptResult>;
generateAudio(command: GenerateAudioCommand): Promise<GenerateAudioResult>;
```

### Script Service
```ts
createScript(input: {
  prompt: string;
  conversationLength?: "short" | "medium" | "long";
}): Promise<{
  scriptId: UUID;
  script: string;
  tone: Tone;
  mood: Mood;
  toneDescription: string;
  moodDescription: string;
  markers: ToneMoodMarker[];
  estimatedTokens: number;
}>;
```

### Audio Service
```ts
createAudio(input: {
  script: string;
  markers: ToneMoodMarker[];
  audioFormat?: AudioFormat;
}): Promise<{
  audioId: UUID;
  audioUrl: string;
  durationSeconds: number;
  sizeBytes: number;
  generationCostEstimate: string;
  fidelityNotes?: string[];
}>;
```

### LLM Adapter
```ts
generateConversation(input: {
  prompt: string;
  conversationLength?: "short" | "medium" | "long";
}): Promise<ProviderConversationResult>;

analyzeTranscript(input: {
  transcript: string;
  questions: string[];
  analysisType?: "qualitative" | "quantitative" | "mixed";
}): Promise<ProviderAnalysisResult>;
```

### TTS Adapter
```ts
synthesizeAudio(input: {
  script: string;
  markers: ToneMoodMarker[];
  audioFormat: AudioFormat;
}): Promise<ProviderAudioResult>;
```

## Analysis Methods

### Analysis Controller
```ts
uploadAudio(req: UploadAudioRequest): Promise<UploadAudioResponse | ApiError>;
startTranscription(req: StartTranscriptionRequest): Promise<StartTranscriptionResponse | ApiError>;
startAnalysis(req: StartAnalysisRequest): Promise<StartAnalysisResponse | ApiError>;
getStatus(req: GetConversationStatusRequest): Promise<GetConversationStatusResponse | ApiError>;
```

### Analysis Orchestrator
```ts
startTranscription(command: StartTranscriptionCommand): Promise<TranscriptionJobAccepted>;
startAnalysis(command: StartAnalysisCommand): Promise<AnalysisJobAccepted>;
resolveStatus(query: StatusQuery): Promise<ConversationStatusView>;
```

### Upload Service
```ts
acceptUpload(input: {
  fileName: string;
  contentType: string;
  bytes: Buffer;
}): Promise<{
  uploadId: UUID;
  fileName: string;
  fileSizeBytes: number;
  audioFormat: string;
  durationEstimate: number;
  createdAt: ISODateTime;
}>;
```

### Transcription Service
```ts
transcribe(input: {
  uploadId: UUID;
}): Promise<{
  transcriptionId: UUID;
  text: string;
  confidence?: number;
  durationSeconds: number;
  language: string;
  costEstimate: string;
}>;
```

### Analysis Service
```ts
analyze(input: {
  uploadId: UUID;
  questions: string[];
  analysisType?: "qualitative" | "quantitative" | "mixed";
  format?: "structured" | "freeform";
}): Promise<{
  analysisId: UUID;
  questions: string[];
  answers: Array<string | Record<string, unknown>>;
  summary: string;
  metrics?: Record<string, number>;
  costEstimate: string;
}>;
```

### STT Adapter
```ts
transcribeAudio(input: {
  bytes: Buffer;
  contentType: string;
}): Promise<ProviderTranscriptionResult>;
```

## Shared Methods
```ts
validateRequest<T>(schemaName: string, payload: unknown): T;
validateResponse<T>(schemaName: string, payload: unknown): T;

toApiError(error: unknown, correlationId: string): ApiError;

estimateGenerationCost(input: {
  tokenCount?: number;
  audioSeconds?: number;
}): string;

estimateAnalysisCost(input: {
  transcriptChars?: number;
  questionCount?: number;
}): string;

getLlmConfig(): ProviderRuntimeConfig;
getTtsConfig(): ProviderRuntimeConfig;
getSttConfig(): ProviderRuntimeConfig;

trackEvent(name: string, attributes: Record<string, unknown>): void;
trackError(name: string, attributes: Record<string, unknown>): void;
```

## Retry Policy Alignment
- Endpoint handlers do not apply automatic retries.
- Provider calls return retryable/non-retryable classification through mapped errors.
- User-driven retry is handled by frontend workflow controls.

## Dynamic Tone/Mood Continuation Notes
- Marker location semantics and normalization rules are intentionally deferred to Functional Design.
- Application Design establishes only that script generation and audio generation share a common machine-readable marker contract.
