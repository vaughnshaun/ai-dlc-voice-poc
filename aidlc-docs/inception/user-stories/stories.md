# User Stories - Voice Metrics V1

## Overview

User stories in Voice Metrics V1 follow a **feature-based breakdown** with stories organized by user flow (generation first, then analysis). Each story includes:
- **INVEST Criteria** compliance (Independent, Negotiable, Valuable, Estimable, Small, Testable)
- **Detailed Acceptance Criteria** including edge cases (10+ criteria per complex story)
- **Definition of Done**: TDD-first (tests written before implementation)
- **Persona Mapping** at feature-group level
- **V1 Scope** boundaries clearly marked; V2 features deferred

---

# GENERATION FLOW STORIES

## Epic: Conversation Generation (Primary Persona: Alex - Developer)

### Story GEN-01: Backend Generates Conversation Script from Prompt

**As a** developer using Voice Metrics  
**I want to** submit a conversation type prompt and receive a generated conversation script  
**So that** I can get realistic multi-turn conversation content for testing without manual authoring

**Personas**: Alex (Developer), Casey (QA Analyst)

**Acceptance Criteria**

1. **Backend API Endpoint**: Implement `POST /api/conversations/generate-script` that accepts a JSON payload with `prompt` (string, required) and optional `conversationLength` (short/medium/long).
2. **Input Validation**: Reject prompts shorter than 10 characters or longer than 1000 characters with clear error message.
3. **LLM Integration**: Call an LLM provider (e.g., OpenAI GPT-4, Claude) with a system prompt that instructs generation of realistic multi-turn conversations.
4. **Response Format**: Return a JSON object containing:
   - `scriptId` (string, UUID for tracking)
   - `script` (string, full multi-turn conversation with speaker labels like "Customer:" and "Agent:")
   - `estimatedTokens` (integer, approximate LLM token count for cost estimation)
5. **Error Handling**: If LLM provider fails/times out (>30s), return HTTP 503 with error message indicating provider unavailability and suggest retry.
6. **Conversation Format**: Generated scripts must have clear speaker turns (minimum 6 exchanges, maximum 20 for short/medium; adjust for long).
7. **Reasonable Content**: Scripts should reflect realistic conversation patterns (greetings, requests, resolutions, closings).
8. **Performance**: API responds within 5-30s depending on LLM latency and conversation length (acceptable range for POC).
9. **Test Coverage**: Unit tests cover:
   - Valid prompt generates response with required fields
   - Invalid prompts return validation errors
   - LLM failure returns 503 status
   - Response format matches schema
   - Token estimation is accurate (±10%)
10. **Integration Tests**: End-to-end test calls real LLM (if available in test environment) and validates response structure.

**Definition of Done**: Tests written first (TDD); implementation passes all tests; error responses logged for debugging

---

### Story GEN-02: Backend Includes Tone & Mood Analysis in Script Response

**As a** developer  
**I want to** receive tone and mood information with the generated script  
**So that** I can understand the conversational context before editing or generating audio

**Personas**: Alex (Developer), Casey (QA Analyst)

**Acceptance Criteria**

1. **Enhanced Response**: Extend `POST /api/conversations/generate-script` response to include:
   - `tone` (string, e.g., "professional", "casual", "frustrated", "sympathetic")
   - `mood` (string, e.g., "positive", "neutral", "negative", "urgent")
   - `toneDescription` (string, 2-3 sentence explanation of detected/suggested tone)
   - `moodDescription` (string, 2-3 sentence explanation of detected mood)
2. **LLM Analysis Prompt**: System prompt should instruct LLM to analyze and return tone/mood as part of response or via separate analysis pass.
3. **Predefined Values**: Tone and mood values come from a small predefined enum (e.g., tone: professional, casual, frustrated, sympathetic; mood: positive, neutral, negative, urgent) to ensure consistency.
4. **Accuracy**: Tone and mood should align with the script content (e.g., frustrated customer should have "frustrated" tone and "negative" mood).
5. **Response Schema**: JSON response includes nested object: `{ tone: string, mood: string, toneDescription: string, moodDescription: string }`.
6. **Backward Compatibility**: Existing clients calling endpoint without expecting tone/mood still work (new fields added, not breaking change).
7. **Performance**: No significant latency increase (tone/mood included in same LLM call, not separate call).
8. **Test Coverage**: Unit tests validate:
   - Tone/mood fields present in response
   - Values are from predefined enums
   - Descriptions are meaningful 2-3 sentences
   - Response schema is valid JSON
9. **Integration Tests**: End-to-end test confirms tone/mood match script content.
10. **Edge Case**: If LLM cannot infer tone/mood, return sensible defaults (e.g., "neutral", "positive") rather than failing.

**Definition of Done**: Tests written first; implementation validates tone/mood values; descriptions are meaningful; all tests pass

---

### Story GEN-03: Frontend Displays Script Preview with Tone & Mood

**As a** developer  
**I want to** see the generated script preview with tone and mood information in the frontend  
**So that** I can review content before committing to audio generation

**Personas**: Alex (Developer), Casey (QA Analyst), Jordan (Product Manager for demos)

**Acceptance Criteria**

1. **Preview UI Component**: Implement a frontend component that displays:
   - Script preview as formatted text (speaker labels + dialogue)
   - Tone badge/label with color coding (e.g., green for professional, yellow for casual, red for frustrated)
   - Mood badge/label with color coding (e.g., green for positive, gray for neutral, red for negative)
   - Tone and mood descriptions in readable format (sidebar or below script)
2. **Read-Only Preview State**: Script preview is initially read-only (no inline editing in this story; that's GEN-04).
3. **Formatting**: Script text uses monospace or formatted font with clear speaker labels and indented dialogue for readability.
4. **Responsive Design**: Preview is readable on desktop (minimum 1024px width) and mobile (minimum 375px width).
5. **Loading State**: Show loading indicator while backend generates script; show spinner for 5-30s typical latency.
6. **Error Display**: If generation fails, display user-friendly error message (e.g., "Generation service unavailable. Please try again in a moment.").
7. **Success Feedback**: Brief success message or visual confirmation when generation completes and preview appears.
8. **Copy/Share**: Button to copy script text (for manual sharing or debugging).
9. **Accessibility**: Tone/mood colors are not the only differentiator; include text labels. ARIA labels for screen readers.
10. **Test Coverage**: Unit/component tests validate:
    - Preview renders generated script text
    - Tone and mood badges display correctly
    - Error messages appear on generation failure
    - Loading state transitions to preview on success
    - Responsive layout passes mobile/desktop checks

**Definition of Done**: Component tests written first; accessibility passes basic WCAG checks; responsive design verified on 2+ breakpoints

---

### Story GEN-04: Frontend Supports Inline Editing of Script, Tone, and Mood

**As a** developer  
**I want to** edit the script, tone, and mood inline before generating audio  
**So that** I can adjust content to match my specific testing needs without re-running generation

**Personas**: Alex (Developer), Casey (QA Analyst)

**Acceptance Criteria**

1. **Edit Mode Toggle**: Add "Edit" button to switch from read-only preview to editable state; add "Done Editing" button to confirm changes.
2. **Script Editing**: Script text becomes editable textarea/contenteditable field with monospace font; user can modify dialogue and speaker labels.
3. **Tone Selection**: Tone becomes a dropdown/select with predefined values (professional, casual, frustrated, sympathetic); user can select different tone.
4. **Mood Selection**: Mood becomes a dropdown/select with predefined values (positive, neutral, negative, urgent); user can select different mood.
5. **Character Limit**: Script textarea enforces reasonable max length (e.g., 5000 characters) to prevent excessive LLM analysis load in downstream steps.
6. **Live Validation**: Warn user if script is empty or tone/mood is not selected; disable "Proceed" button until valid.
7. **Unsaved Changes Indicator**: Visual indicator (e.g., "*" or "Unsaved") shows when changes are pending.
8. **Reset Option**: "Reset to Generated" button reverts edits back to original generated content.
9. **State Persistence (Session)**: Edited state remains in memory during session (no backend persistence for V1).
10. **Accessibility**: All form controls have clear labels and keyboard navigation (Tab, Enter, Esc for cancel).
11. **Test Coverage**: Component tests validate:
    - Edit toggle switches between read-only and edit modes
    - Script text can be edited and changes display
    - Tone/mood dropdowns update state
    - Character limit enforced (script textarea rejects excess)
    - Validation shows/hides based on content
    - "Reset" button reverts to original
    - Keyboard navigation works as expected

**Definition of Done**: Component tests written; validation logic tested; accessibility verified; responsive in edit mode

---

### Story GEN-05: Backend Generates Audio from Edited Script & Tone/Mood

**As a** developer  
**I want to** submit the edited script, tone, and mood to the backend and receive generated audio  
**So that** I can download conversation audio for integration testing or demos

**Personas**: Alex (Developer), Casey (QA Analyst)

**Acceptance Criteria**

1. **Backend Endpoint**: Implement `POST /api/conversations/generate-audio` accepting:
   - `script` (string, required)
   - `tone` (string, required, from predefined enum)
   - `mood` (string, required, from predefined enum)
   - `audioFormat` (string, optional, default "mp3"; supports "mp3", "wav" for V1)
2. **TTS Provider Integration**: Use real TTS provider (e.g., Google Cloud Text-to-Speech, AWS Polly, Azure Speech, or similar) to generate audio from script.
3. **Voice Selection**: Select voice based on tone/mood context (e.g., professional tone → professional voice, frustrated tone → stressed voice; API provider voice selection).
4. **Speaker Mapping**: Parse script speaker labels and vary voices appropriately (e.g., "Customer:" uses voice A, "Agent:" uses voice B) for realism.
5. **Generated File**: Return audio file or URL to downloadable audio; V1 can return file directly or pre-signed URL if stored temporarily.
6. **File Metadata**: Response includes:
   - `audioId` (string, UUID for tracking)
   - `audioUrl` (string, download URL or data URI)
   - `durationSeconds` (number, estimated/actual audio length)
   - `sizeBytes` (number, audio file size)
   - `generationCostEstimate` (string, cost estimate for TTS provider in USD)
7. **Error Handling**: If TTS provider fails/unavailable, return HTTP 503 with error message; if script parsing fails, return HTTP 400 with parsing error.
8. **Performance**: Audio generation completes within reasonable time (15-120s depending on script length and provider latency).
9. **Test Coverage**: Unit tests cover:
   - Valid script/tone/mood generates audio response with required fields
   - Invalid inputs return 400/403 errors
   - TTS provider failure returns 503
   - Audio metadata is accurate (duration, size, cost)
   - Speaker mapping logic correctly parses labels
10. **Integration Tests**: End-to-end test (if TTS provider available in test environment):
    - Submit real script with tone/mood
    - Receive audio file or URL
    - Verify audio is playable/valid format

**Definition of Done**: Tests written first; error handling covers provider failures; metadata calculations verified; cost estimates provided

---

### Story GEN-05A: Generated Audio Uses Script-Derived Tone and Mood Shift Markers Per Speaker

**As a** developer  
**I want to** generate audio from a script that already includes speaker-specific tone and mood change markers  
**So that** the final conversation sounds more realistic and reflects how tone and mood shift naturally during real conversations

**Personas**: Alex (Developer), Casey (QA Analyst), Jordan (Product Manager for demos)

**Acceptance Criteria**

1. **Script Generation Contract**: `POST /api/conversations/generate-script` must return machine-readable tone/mood shift data in addition to the script text, so the conversation is not modeled as one static tone and one static mood for the full exchange.
2. **Marker Content**: Each tone/mood marker must identify:
   - the speaker it applies to
   - the location where the shift begins (for example turn, line, or segment reference)
   - the tone to apply
   - the mood to apply
   - optional brief rationale or label for human review
3. **Baseline + Shifts**: Generated output must include an initial baseline marker for each active speaker and additional markers whenever the script content implies a meaningful tone or mood change.
4. **Script-Derived Behavior**: Tone and mood markers must be derived from the actual script content rather than assigned as a single global conversation setting.
5. **Per-Speaker Independence**: Different speakers may have different tone/mood states at the same point in the conversation, and a change for one speaker must not implicitly overwrite the other speaker's state.
6. **Audio Generation Input**: `POST /api/conversations/generate-audio` must accept the generated or user-edited marker data and preserve speaker-level tone/mood transitions when orchestrating TTS generation.
7. **Best-Effort Expressiveness**: If the chosen TTS provider cannot apply every requested nuance directly, the system must still preserve distinct speaker changes as closely as provider capabilities allow and report any degraded fidelity in a non-failing response field or log path.
8. **Preview/Edit Compatibility**: Marker data must be structured so downstream preview and editing flows can display and update it without reconstructing tone/mood shifts from raw prose.
9. **Validation Rules**: Backend validation must reject malformed marker payloads with clear errors, including unknown speakers, missing shift locations, or unsupported tone/mood values.
10. **Test Coverage**: Unit tests must cover:
    - script generation responses that include valid marker data
    - multiple tone/mood transitions for the same speaker
    - overlapping speaker timelines with independent states
    - audio-generation requests that consume marker data correctly
    - malformed marker payload rejection
11. **Integration Tests**: End-to-end coverage must confirm that a generated conversation with at least two tone/mood shifts produces output metadata and audio-generation requests that preserve those speaker-level transitions through the generation pipeline.

**Definition of Done**: Tests written first; marker schema is validated; generated scripts clearly identify speaker-specific tone/mood shifts; audio generation consumes the same marker model without collapsing to a static conversation-wide tone/mood

---

### Story GEN-05B: Script Context Is the Source of Truth for Dynamic Tone and Mood

**As a** developer  
**I want to** edit the script without managing separate tone and mood controls  
**So that** the generated audio reflects the script's changing context without confusing extra inputs or validation

**Personas**: Alex (Developer), Casey (QA Analyst), Jordan (Product Manager for demos)

**Acceptance Criteria**

1. **Script-First Editing**: The generation flow must allow users to edit the script itself as the primary way to influence tone and mood, without requiring standalone tone or mood selections before audio generation.
2. **Derived Expressive Preview**: Whenever the script is generated or edited, the system must derive current tone/mood guidance from the script and show it as contextual output rather than as mandatory input controls.
3. **Dynamic Updates**: If a script revision introduces, removes, or changes a tone or mood shift for a speaker, the derived expressive guidance and downstream audio-generation payload must update to reflect the new script context.
4. **Explicit Script Cues**: If the script explicitly indicates a change in delivery for a speaker, such as becoming calmer, more urgent, frustrated, or reassuring, the derivation logic must treat that change as affecting the generated audio for the relevant speaker segment.
5. **Implicit Context Support**: If the script does not use explicit markers but the surrounding dialogue clearly changes tone or mood, the system may still derive expressive changes from context, as long as the behavior remains consistent with the approved marker model from `GEN-05A`.
6. **Reduced Validation Friction**: Validation must not block audio generation simply because standalone tone/mood fields are absent; validation should focus on malformed scripts, unresolvable speaker references, or derivation failures that materially prevent audio generation.
7. **Clear Error Messaging**: When derivation fails for part or all of a script, the system must return a clear explanation of what in the script could not be interpreted and what the user can change, instead of surfacing generic validation errors.
8. **Backward-Compatible Contract Evolution**: The generation API may continue returning structured marker data, but the user-facing contract must make the current script authoritative over any stale or conflicting derived tone/mood state.
9. **Test Coverage**: Unit and component tests must cover:
   - script-only edits that change derived tone/mood output
   - explicit in-script tone change cues affecting a single speaker
   - validation success when no standalone tone/mood fields are supplied
   - validation failure only for true derivation or script-shape errors
   - stale derived state being refreshed from the latest approved script
10. **Integration Tests**: End-to-end coverage must confirm that editing a script to introduce a tone shift changes the derived marker output and the resulting audio-generation behavior without requiring manual tone/mood control updates.

**Definition of Done**: Tests written first; script context is authoritative for expressive changes; confusing standalone tone/mood controls are no longer required to produce dynamic audio behavior; validation errors are limited to actionable script or derivation problems

---

### Story GEN-06: Frontend Implements Audio Download & Playback

**As a** developer  
**I want to** download the generated audio or play it in the browser  
**So that** I can listen to the conversation before using it in tests or demos

**Personas**: Alex (Developer), Casey (QA Analyst), Jordan (Product Manager for demos)

**Acceptance Criteria**

1. **Audio Player UI**: Display HTML audio player (`<audio>` tag) with play/pause/progress controls.
2. **Download Button**: Provide "Download Audio" button that downloads audio file with sensible name (e.g., `voice-metrics-{timestamp}.mp3`).
3. **Audio Metadata Display**: Show audio duration, file size, and TTS cost estimate in user-friendly format.
4. **Loading/Error States**: Show loading spinner during audio generation; display error message if generation fails.
5. **Browser Support**: Audio player works in modern browsers (Chrome, Firefox, Safari, Edge); falls back gracefully if HTML5 audio not supported.
6. **Accessibility**: Audio controls are keyboard-accessible; volume control available; transcript or captions optional (V1 may skip, V2 could add).
7. **State Management**: Generated audio persists during session; user can download multiple times without re-generating.
8. **Cost Feedback**: Display TTS cost estimate clearly to help developer understand expense.
9. **Test Coverage**: Component tests validate:
   - Audio player renders with required controls
   - Download button triggers download with correct filename
   - Metadata displays correctly (duration, size, cost)
   - Error message appears on generation failure
   - Loading state transitions on success
   - Keyboard controls work (play/pause via spacebar, etc.)
10. **Integration Tests**: End-to-end test using generated or deterministic fixture audio without changing the shipped runtime path:
    - Generate audio and display in player
    - Play/pause/seek controls function
    - Download triggers file download

**Definition of Done**: Component tests written; audio player tested in 2+ browsers; accessibility verified; cost display prominent

---

# ANALYSIS FLOW STORIES

## Epic: Conversation Analysis (Primary Persona: Morgan - Support Lead)

### Story AN-01: Backend Implements Audio File Upload & Validation

**As a** support lead  
**I want to** upload a voice conversation audio file to Voice Metrics  
**So that** I can analyze its contents and get insights

**Personas**: Morgan (Support Lead), Alex (Developer for testing)

**Acceptance Criteria**

1. **Upload Endpoint**: Implement `POST /api/conversations/upload` accepting multipart form data with audio file.
2. **File Size Limits**: Accept audio files up to 50 MB; reject files >50 MB with clear error message.
3. **Supported Formats**: Accept common audio formats (mp3, wav, m4a, ogg for V1); reject unsupported formats with error.
4. **File Validation**: Validate file is actually an audio file (check MIME type + file header signature).
5. **Virus/Malware Scan**: V1 optional (can skip); if implemented, integrate basic file scan.
6. **Storage**: Store uploaded file temporarily in working directory or temp storage (no persistent database for V1).
7. **Upload Response**: Return JSON with:
   - `uploadId` (string, UUID for tracking)
   - `fileName` (string, original filename)
   - `fileSizeBytes` (number, file size)
   - `audioFormat` (string, detected format)
   - `durationEstimate` (number, estimated duration in seconds based on file size)
8. **Error Handling**: Return appropriate HTTP status codes:
   - 400 for invalid file type or too small (<100ms)
   - 413 for file too large (>50 MB)
   - 503 for storage/system errors
9. **Rate Limiting**: V1 optional; if implemented, limit uploads to 10 per minute per IP.
10. **Test Coverage**: Unit tests cover:
    - Valid audio file accepted
    - Oversized files rejected (>50 MB)
    - Invalid file types rejected
    - File validation logic checks MIME type and header
    - Upload response includes required fields
    - Error responses have clear messages

**Definition of Done**: Tests written first; file validation tested with real audio samples; error messages user-friendly

---

### Story AN-02: Backend Transcribes Audio to Text

**As a** support lead  
**I want to** have my uploaded audio transcribed to text  
**So that** I can see what was said in the conversation

**Personas**: Morgan (Support Lead), Alex (Developer for testing)

**Acceptance Criteria**

1. **Transcription Endpoint**: Implement `POST /api/conversations/{uploadId}/transcribe` that queues transcription job.
2. **Transcription Service**: Use real speech-to-text provider (e.g., Google Cloud Speech-to-Text, AWS Transcribe, Azure Speech, Deepgram, or similar).
3. **Asynchronous Processing**: Transcription runs asynchronously (can implement polling or callback pattern):
   - Polling: Client polls `/api/conversations/{uploadId}/status` to check transcription progress
   - Callback: Return job ID and status endpoint; frontend polls until complete
4. **Transcript Format**: Return transcript with:
   - `transcriptionId` (string, UUID)
   - `text` (string, full transcription)
   - `confidence` (number, 0-1 confidence score if provider supplies)
   - `durationSeconds` (number, actual audio duration from transcription)
   - `language` (string, detected language or default to "en")
5. **Speaker Diarization** (optional for V1, nice-to-have): If provider supports, attempt to detect multiple speakers and label turns (e.g., "Speaker 1:", "Speaker 2:").
6. **Error Handling**: If transcription fails (unsupported language, audio too poor, provider error), return clear error message and allow retry.
7. **Performance**: Transcription should complete within reasonable time (30s - 5 min depending on audio length and provider latency).
8. **Cost Estimate**: Include cost estimate for transcription service in response.
9. **Test Coverage**: Unit tests cover:
   - Valid audio file triggers transcription job
   - Transcription response includes required fields
   - Confidence/language fields populated if available
   - Error handling for transcription failure
   - Status polling returns correct states (pending, complete, error)
10. **Integration Tests**: End-to-end test (if provider available):
    - Upload audio → Transcribe → Retrieve transcript
    - Verify transcript quality (contains expected content)
    - Cost estimate calculated correctly

**Definition of Done**: Tests written first; async workflow tested; error recovery verified; cost transparency included

---

### Story AN-03: Backend Analyzes Transcript to Answer Custom Questions

**As a** support lead  
**I want to** ask custom questions about the conversation and get LLM-powered answers  
**So that** I can get insights tailored to my specific analysis needs

**Personas**: Morgan (Support Lead), Alex (Developer for testing)

**Acceptance Criteria**

1. **Analysis Endpoint**: Implement `POST /api/conversations/{uploadId}/analyze` accepting:
   - `questions` (array of strings, required, 1-5 questions per request)
   - `analysisType` (string, optional: "qualitative", "quantitative", or "mixed"; default "mixed")
   - `format` (string, optional: "structured", "freeform"; default "freeform")
2. **LLM Analysis**: Use LLM provider (e.g., OpenAI GPT-4, Claude) with prompt that includes:
   - Conversation transcript
   - User questions
   - Context about conversation type (support call, sales call, etc., if known)
3. **Question Validation**: Validate each question is 10-500 characters; reject invalid questions with error.
4. **Analysis Response**: Return JSON with:
   - `analysisId` (string, UUID)
   - `questions` (array of original questions)
   - `answers` (array of answers, one per question, string or structured object based on format)
   - `summary` (string, 2-3 sentence summary of key findings)
   - `metrics` (object, optional, if `analysisType` is "quantitative" or "mixed")
     - `sentimentScore` (number, -1 to 1)
     - `customerSatisfaction` (number, 0-100 if estimatable)
     - `issueCount` (number, count of issues mentioned)
     - Other relevant metrics
5. **Error Handling**: If LLM provider fails or transcript not available, return 503/400 with clear message.
6. **Context Limitation**: Prompts should work with conversations up to typical call length (15-30 min audio); warn if audio very long (>60 min).
7. **Performance**: Analysis completes within 10-60s depending on LLM provider and question complexity.
8. **Cost Estimate**: Include cost estimate for LLM analysis in response.
9. **Test Coverage**: Unit tests cover:
   - Valid questions generate analysis response
   - Invalid/missing transcript returns error
   - Answer count matches question count
   - Metrics are reasonable (e.g., sentiment -1 to 1)
   - LLM provider failure returns 503
   - Cost estimate calculated
10. **Integration Tests**: End-to-end test (if LLM available):
    - Submit questions about known conversation
    - Retrieve answers and verify they address questions
    - Check metrics are reasonable for conversation content

**Definition of Done**: Tests written first; LLM prompts validated; metrics calculations tested; cost transparency included

---

### Story AN-04: Frontend Implements File Upload UI

**As a** support lead  
**I want to** upload an audio file via a simple frontend form  
**So that** I can start the analysis process

**Personas**: Morgan (Support Lead), Alex (Developer for testing)

**Acceptance Criteria**

1. **Upload Form UI**: Implement form component with:
   - File input field ("Choose File" button or drag-drop zone)
   - Drag-and-drop support for convenience
   - "Upload" button to submit file
   - Progress indicator showing upload progress (percentage or bytes transferred)
2. **File Validation (Client-Side)**: Before upload, check:
   - File is present and selected
   - File size is <50 MB (show warning if larger)
   - File type appears to be audio (check extension, show warning if not)
3. **Upload Feedback**: Show appropriate message:
   - Loading/uploading message with progress bar
   - Success message with upload confirmation
   - Error message with reason (file too large, unsupported format, network error, etc.)
4. **Error Recovery**: After upload error, allow user to retry or select different file.
5. **Accessibility**: Form is keyboard-accessible; labels for all inputs; error messages announced to screen readers.
6. **Responsive Design**: Works on desktop and mobile (file input accessible on all devices).
7. **State Management**: Track upload state (idle, uploading, success, error); persist uploadId for downstream analysis.
8. **Next Steps Prompt**: After successful upload, show message indicating next step (e.g., "Transcription in progress... " or "Ready to analyze").
9. **Test Coverage**: Component tests validate:
   - File input field accepts file selection
   - Drag-drop area accepts dropped files
   - Client-side validation checks file size/type
   - Upload button submits form data
   - Progress indicator updates during upload
   - Success/error messages display correctly
   - Keyboard navigation works
10. **Integration Tests**: End-to-end test:
    - Select file, upload, receive confirmation
    - Error cases (oversized file, wrong format, network error) handled gracefully

**Definition of Done**: Component tests written; validation logic tested; accessibility verified; responsive on mobile/desktop

---

### Story AN-05: Frontend Displays Transcript & Question Input Form

**As a** support lead  
**I want to** see the transcribed conversation text and ask custom questions  
**So that** I can analyze the conversation in detail

**Personas**: Morgan (Support Lead), Alex (Developer for testing)

**Acceptance Criteria**

1. **Transcript Display**: Show transcribed text in readable format:
   - Monospace or formatted font
   - Speaker labels clearly visible (if diarization available)
   - Scrollable if transcript is long
   - Copy transcript to clipboard button for convenience
2. **Question Input Form**: Provide form for entering analysis questions:
   - Text area for entering questions (one per line or one per submission)
   - "Add Question" button to add multiple questions (up to 5 per analysis)
   - "Remove Question" button to delete individual questions
   - "Clear All" button to reset form
3. **Question Validation**: Client-side checks:
   - Each question is 10-500 characters
   - At least one question present before submission
   - Show validation feedback inline (error under question field)
4. **Submit & Loading**: "Analyze" button submits questions:
   - Disabled until questions are valid
   - Shows loading state while analysis processes
   - Displays progress message (e.g., "Analyzing... please wait")
5. **Accessibility**: Form controls have clear labels; keyboard navigation (Tab, Enter); error messages announced.
6. **Error Handling**: If transcript fetch fails or analysis unavailable, show user-friendly error with retry option.
7. **Responsive Design**: Transcript and form are readable on desktop (1024px+) and mobile (375px+); form layout adapts on small screens.
8. **Test Coverage**: Component tests validate:
   - Transcript displays with proper formatting
   - Questions form renders with add/remove buttons
   - Validation checks question length and count
   - Submit button disabled until questions valid
   - Loading state shows during analysis
   - Keyboard navigation works
   - Error messages display on failure
   - Responsive layout passes mobile/desktop checks
9. **Integration Tests**: End-to-end test:
   - Upload → Transcribe → View transcript → Enter questions → Submit

**Definition of Done**: Component tests written; form validation tested; accessibility verified; responsive verified

---

### Story AN-06: Frontend Displays Analysis Results with Metrics & Answers

**As a** support lead  
**I want to** see the analysis results with clear answers to my questions and any metrics  
**So that** I can understand the conversation insights and make decisions based on findings

**Personas**: Morgan (Support Lead), Alex (Developer for testing)

**Acceptance Criteria**

1. **Results Display**: Show analysis results in organized layout:
   - Questions displayed with corresponding answers below each
   - Summary at top (2-3 sentence key findings)
   - Metrics section (if provided) with sentiment, satisfaction, issue count, etc.
2. **Answer Formatting**: Answers display in readable format:
   - Preserve line breaks and paragraphs
   - Highlight key insights if provided by LLM
   - Support basic text formatting (bold, italic) if LLM returns it
3. **Metrics Visualization** (Nice-to-have for V1, could defer to V2):
   - Sentiment score: Display on -1 to 1 scale with color coding (red for negative, green for positive)
   - Satisfaction score: Display as percentage with bar chart or similar
   - Issue count: Simple number with list of detected issues (if available)
4. **Export/Share** (Optional for V1):
   - "Copy Results" button to copy text to clipboard
   - "Download Report" button to save results as text or PDF (V1: text file; V2: PDF)
5. **Navigation**: Provide "New Analysis" button to start a new upload or "Ask More Questions" button to continue analyzing same conversation.
6. **Accessibility**: Results are readable by screen readers; semantic HTML; sufficient color contrast.
7. **Responsive Design**: Results display well on desktop and mobile; tables/metrics scale appropriately.
8. **Performance**: Results load quickly once backend analysis completes (frontend receives data and renders).
9. **Test Coverage**: Component tests validate:
   - Results data renders correctly
   - Questions and answers display in order
   - Summary text appears
   - Metrics display with correct values
   - Sentiment color coding is correct (-1 red, +1 green)
   - Export buttons trigger copy/download
   - Navigation buttons work
   - Responsive layout passes mobile/desktop checks
10. **Integration Tests**: End-to-end test:
    - Complete upload → transcribe → analyze → view results flow
    - Verify results data matches backend response

**Definition of Done**: Component tests written; data rendering tested; accessibility verified; responsive verified

---

# SHARED INFRASTRUCTURE & CROSS-CUTTING STORIES

### Story INFRA-01: Implement Shared Error Handling & Retry Mechanism

**As a** developer or end user  
**I want to** see clear error messages and have retry capabilities  
**So that** I can recover gracefully when external services fail

**Personas**: Alex (Developer - Primary), Morgan (Support Lead - Secondary)

**Acceptance Criteria**

1. **Centralized Error Handler**: Implement error handling middleware/utilities in backend that catch and transform errors into standardized JSON responses:
   - HTTP status code (400, 403, 500, 503, etc.)
   - Error code (e.g., "INVALID_INPUT", "PROVIDER_UNAVAILABLE", "AUTH_FAILED")
   - User-friendly message (explains what went wrong and what to do)
   - Request ID for debugging
   - Retry recommendation (if applicable)
2. **Frontend Error Display**: Implement error UI that:
   - Shows error messages prominently but not alarmingly
   - Suggests retry action when appropriate
   - Provides request ID to user for support reference
   - Does not expose sensitive stack traces
3. **Retry Logic**:
   - Client-side: Implement retry button/button for user-triggered retries
   - Server-side: Implement automatic retries for transient provider failures (up to 3 retries with exponential backoff, 100-1000ms)
4. **Provider Failures**: Handle common failure modes:
   - LLM provider timeout → return 503 with "Service temporarily unavailable"
   - TTS provider not available → return 503 with clear message
   - Speech-to-text quota exceeded → return 429 with "Rate limit exceeded, please try later"
5. **Network Errors**: Client-side handles network failures (timeout, connection refused) with user-friendly message and retry option.
6. **Logging**: Log all errors (with stack traces) server-side for debugging; do not expose traces to user.
7. **Test Coverage**: Unit tests cover:
   - Error transformation logic (error object → JSON response)
   - Status code mapping (e.g., timeout → 503)
   - Error message clarity (no jargon, actionable)
   - Retry logic (exponential backoff calculation)
   - Frontend displays error messages from backend responses
8. **Integration Tests**: End-to-end tests cover:
   - Simulated provider failure → user sees error message
   - User clicks retry → operation retried
   - Multiple retries exhaust → user gets final error

**Definition of Done**: Error handling middleware tested; user-facing error messages reviewed for clarity; retry logic verified

---

### Story INFRA-02: Backend API Documentation & Local Setup Guide

**As a** developer  
**I want to** have clear API documentation and setup instructions  
**So that** I can quickly get Voice Metrics running locally and understand how to use it

**Personas**: Alex (Developer - Primary), Casey (QA Analyst - Secondary)

**Acceptance Criteria**

1. **API Documentation**: Create API docs (OpenAPI/Swagger or similar) covering:
   - All endpoints (GET, POST, etc.)
   - Request/response examples for each endpoint
   - Error codes and meanings
   - Required authentication/headers (if any)
   - Rate limits (if applicable)
2. **Quickstart Guide** (README or QUICKSTART.md):
   - Prerequisites (Node.js version, Python version if applicable, etc.)
   - Step-by-step local setup (clone, install dependencies, set environment variables)
   - AI provider setup instructions (e.g., how to get OpenAI API key, set it in .env)
   - Cost awareness notes (approximate costs for typical operations)
   - How to run tests
   - How to start backend and frontend locally
   - How to access frontend URL (e.g., http://localhost:3000)
3. **Environment Setup**: Provide .env.example or equivalent with all required/optional variables:
   - LLM_PROVIDER (e.g., "openai", "anthropic")
   - LLM_API_KEY (placeholder)
   - TTS_PROVIDER (e.g., "google", "azure")
   - TTS_API_KEY
   - SPEECH_TO_TEXT_PROVIDER
   - SPEECH_TO_TEXT_API_KEY
   - (Other config as needed)
4. **Troubleshooting Guide**: Common issues and solutions:
   - "API key invalid" → verify key is correct and has required permissions
   - "Provider timeout" → check network, verify API is accessible, increase timeout
   - "Port already in use" → use different port or kill existing process
5. **Code Overview**: Brief description of project structure (src/, tests/, etc.) and main components.
6. **Running Tests**: Instructions to run:
   - Unit tests: `npm test` or `pytest` or equivalent
   - Integration tests: `npm run test:integration` or equivalent
   - Test coverage: `npm run test:coverage` or equivalent
7. **Performance Expectations**: Document realistic performance expectations (e.g., script generation 5-30s, audio generation 15-120s).
8. **Support/Issues**: Note for users where to report issues (GitHub issues, email, etc.).
9. **Test Coverage**: Documentation should include links to/examples of test files; docs accuracy checked in manual review.
10. **Format**: Documentation should be:
    - Markdown format for easy reading on GitHub
    - Code blocks properly formatted
    - Headings and sections clear
    - Links working and valid

**Definition of Done**: API docs generated (Swagger/OpenAPI); Quickstart guide written and tested (actual setup performed); troubleshooting guide includes 5+ common issues; project structure documented

---

### Story INFRA-03: Implement Comprehensive Test Coverage & TDD Setup

**As a** developer  
**I want to** have a solid test foundation and TDD workflow established  
**So that** I can write code confidently knowing it's covered by tests

**Personas**: Alex (Developer - Primary), Casey (QA Analyst - Secondary)

**Acceptance Criteria**

1. **Test Framework Setup**: Configure testing framework:
   - Backend: Jest (Node.js) or pytest (Python) or equivalent
   - Frontend: Jest + React Testing Library or equivalent
   - Configure test scripts in package.json/setup.py (e.g., `npm test`, `npm run test:coverage`)
2. **TDD Workflow Template**: Establish pattern:
   - Write failing test first
   - Implement code to make test pass
   - Refactor code while keeping tests passing
   - Document pattern in contribution guide
3. **Unit Test Coverage**: Establish baseline:
   - Core business logic (generation, analysis, transcription) should have 80%+ line coverage
   - Each API endpoint should have unit tests for success and error cases
   - Frontend components should have unit tests for render and interaction
4. **Integration Test Coverage**: Add integration tests for:
   - End-to-end generation flow (prompt → script → audio download)
   - End-to-end analysis flow (upload → transcribe → analyze → results)
   - Error recovery flows (provider failure → retry → success)
5. **Test Utilities**: Provide helper functions for:
   - Creating unit-test doubles for external providers (LLM, TTS, speech-to-text) without changing runtime provider wiring
   - Creating test fixtures (sample scripts, audio files, transcripts)
   - Asserting common patterns (API response format, error structure)
6. **Provider Test Doubles**: Implement test doubles for external services used only in automated tests:
   - Unit-test LLM double that returns fixed responses for testing
   - Unit-test TTS double that returns deterministic binary/text fixtures for testing
   - Unit-test speech-to-text double that returns fixed transcripts
   - Allow automated tests to run without real API keys while preserving real-provider runtime code paths
7. **Test Data**: Create realistic test fixtures:
   - Sample conversation prompts
   - Sample generated scripts
   - Sample audio files (small placeholders for testing, not large real files)
   - Sample transcripts
8. **CI Integration** (Optional for V1): If repo has CI pipeline, configure:
   - Run tests on every commit
   - Fail build if tests fail or coverage drops
   - Report coverage metrics
9. **Test Coverage Reports**: Generate coverage reports:
   - Coverage threshold: 80% for core logic, 60% for UI
   - Report shows file-by-file coverage
   - Identify gaps in coverage
10. **Test Coverage Metrics**: Document in README:
    - Current coverage percentage
    - Link to coverage report (if hosted)
    - Guidelines for maintaining/improving coverage

**Definition of Done**: Test framework configured; unit tests written for core logic; integration tests for end-to-end flows; provider test doubles available for automated tests; coverage reports generated; TDD workflow documented

---

# DEFERRED (V2+) BACKLOG

These stories are explicitly deferred to V2 and later. They are listed here for context and roadmap visibility.

## V2 Features

### Story V2-AUTH: Implement Multi-User Authentication & Session Management
**Personas**: Enterprise admin, multiple end users  
**Summary**: Add user authentication, session tokens, and multi-user support for team/enterprise scenarios.

---

### Story V2-DB: Implement Persistent Data Storage & Analysis History
**Personas**: Support lead, product manager (for insights)  
**Summary**: Add database (e.g., PostgreSQL) to persist conversation metadata, transcripts, analysis results, and user history for long-term insights and reporting.

---

### Story V2-VOICES: Implement Multi-Voice Selection & Customization
**Personas**: Developer, content creator  
**Summary**: Expand TTS integration to support voice selection (male, female, regional accents, etc.) and voice customization (speed, pitch).

---

### Story V2-LARGE-FILES: Optimize Backend for Large Audio Files (100+ MB)
**Personas**: Developer with large-scale testing needs  
**Summary**: Add chunked upload, streaming transcription, and optimized memory handling for files >50 MB (current V1 limit).

---

### Story V2-REPORTS: Implement Analysis Report Generation & Export
**Personas**: Support lead, operations manager  
**Summary**: Add PDF/Excel export of analysis results, templated reports, and batch analysis across multiple conversations.

---

### Story V2-WEBHOOKS: Add Webhook Support for External Integrations
**Personas**: Developer integrating with external systems  
**Summary**: Allow external systems to trigger analysis and receive results via webhooks for automation.

---

### Story V2-ADMIN-PANEL: Implement Admin Dashboard & Usage Monitoring
**Personas**: Enterprise admin, DevOps  
**Summary**: Add admin interface for user management, usage monitoring, cost tracking, and configuration management.

---

### Story V2-ADVANCED-METRICS: Add Advanced Sentiment & Emotion Analysis
**Personas**: Support lead, research analyst  
**Summary**: Integrate advanced NLP/emotion detection libraries for deeper conversation analysis (emotion scores, topic extraction, etc.).

---

# Story INVEST Compliance Matrix

| Story | Independent | Negotiable | Valuable | Estimable | Small | Testable |
|-------|-------------|-----------|----------|-----------|-------|----------|
| GEN-01 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| GEN-02 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| GEN-03 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| GEN-04 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| GEN-05 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| GEN-06 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| AN-01 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| AN-02 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| AN-03 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| AN-04 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| AN-05 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| AN-06 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| INFRA-01 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| INFRA-02 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| INFRA-03 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

---

# Story Summary Statistics

- **Total V1 Stories**: 15 (6 Generation + 6 Analysis + 3 Infrastructure)
- **Total Acceptance Criteria**: 130+ (averaging 8-10 per story)
- **Personas Mapped**: 4 primary + stakeholder coverage
- **Deferred V2 Stories**: 8 epics identified for future roadmap
- **Definition of Done**: All stories TDD-first, tests written before implementation
- **Coverage Target**: 80% line coverage for core logic, 60% for UI
