# Business Rules - Analysis Flow Unit

## Rule Categories
- Upload validation rules
- Transcription workflow rules
- Question and analysis rules
- Transcript presentation rules
- Export and session rules

## Upload Validation Rules

### BR-UPL-01 Supported File Required
Uploaded files must be recognized audio files.

### BR-UPL-02 File Size Limit
Uploaded files must remain within the configured V1 size limit.

### BR-UPL-03 Client and Server Validation Alignment
Client-side checks should mirror server-side upload validation as closely as practical.

## Transcription Workflow Rules

### BR-TRN-01 Explicit Transcription Trigger
Transcription begins only after the user explicitly requests it.

### BR-TRN-02 Transcript May Proceed With Warning
Low-confidence or incomplete transcripts can still be analyzed if the user chooses to continue.

### BR-TRN-03 Generic Speaker Labels Allowed
When diarization is unavailable, generic speaker labels may be used to preserve readability.

## Question and Analysis Rules

### BR-ANL-01 Question Driven Analysis
Analysis is triggered by user-provided questions.

### BR-ANL-02 Question Count Limit
The analysis request should enforce a small bounded question set for V1.

### BR-ANL-03 Question Length Limit
Each question must satisfy the configured minimum and maximum length.

### BR-ANL-04 Fresh Session for New Runs
A new analysis request on the same conversation is treated as a fresh analysis session, not an append-only run.

### BR-ANL-05 User-Defined Metrics First
V1 analysis should prioritize metrics explicitly asked for by the user over a fixed metric catalog.

## Transcript Presentation Rules

### BR-TRS-01 Human Readable Transcript
Transcript output must be readable and support speaker separation where available.

### BR-TRS-02 Copy Support
Transcript content should be easy to copy for downstream work.

### BR-TRS-03 Non-Blocking Diarization Gaps
Missing diarization does not block display of the transcript.

## Export and Session Rules

### BR-EXP-01 Copy and Text Download
Results export is limited to copy and text download in V1.

### BR-EXP-02 Session Persistence Across Refresh
Upload, transcript, and question state are preserved in the backend session during the active flow.

### BR-EXP-03 Retry from Current Session
If analysis fails, the user can retry from the current session without re-uploading unless the upload is invalidated.

## Error Handling Rules

### BR-ERR-01 Immediate Validation Feedback
Invalid uploads or invalid questions should fail fast with clear messages.

### BR-ERR-02 Analysis Failure Does Not Erase Session
Analysis failures do not discard the transcript or the uploaded file.

### BR-ERR-03 Warning Over Hard Failure for Low Confidence
Low-confidence transcript results should warn the user rather than force a hard stop in V1.

## Priority and Conflict Resolution
1. Explicit user transcription action overrides automatic pipeline behavior.
2. Session preservation overrides refresh-based reset behavior.
3. User-defined question metrics override fixed default metrics in V1.
