# Unit of Work Story Map

## Mapping Rules Applied
- Stories are assigned by primary feature, per approved planning decision.
- Feature units own both frontend and backend stories within their flow.
- Cross-cutting stories belong to the Shared Infrastructure Unit.

## Story-to-Unit Mapping
| Story ID | Story Title | Assigned Unit | Notes |
|---|---|---|---|
| GEN-01 | Backend Generates Conversation Script from Prompt | Generation Flow Unit | Backend generation API/orchestration |
| GEN-02 | Backend Includes Tone & Mood Analysis in Script Response | Generation Flow Unit | Backend generation response enrichment |
| GEN-03 | Frontend Displays Script Preview with Tone & Mood | Generation Flow Unit | Frontend generation UX |
| GEN-04 | Frontend Supports Inline Editing of Script, Tone, and Mood | Generation Flow Unit | Frontend generation UX |
| GEN-05 | Backend Generates Audio from Edited Script & Tone/Mood | Generation Flow Unit | Backend TTS workflow |
| GEN-05A | Generated Audio Uses Script-Derived Tone and Mood Shift Markers Per Speaker | Generation Flow Unit | Marker-aware generation contract across preview and TTS workflow |
| GEN-06 | Frontend Implements Audio Download & Playback | Generation Flow Unit | Frontend generation UX |
| AN-01 | Backend Implements Audio File Upload & Validation | Analysis Flow Unit | Backend upload entrypoint |
| AN-02 | Backend Transcribes Audio to Text | Analysis Flow Unit | Backend transcription workflow |
| AN-03 | Backend Analyzes Transcript to Answer Custom Questions | Analysis Flow Unit | Backend analysis workflow |
| AN-04 | Frontend Implements File Upload UI | Analysis Flow Unit | Frontend analysis UX |
| AN-05 | Frontend Displays Transcript & Question Input Form | Analysis Flow Unit | Frontend analysis UX |
| AN-06 | Frontend Displays Analysis Results with Metrics & Answers | Analysis Flow Unit | Frontend analysis UX |
| INFRA-01 | Implement Shared Error Handling & Retry Mechanism | Shared Infrastructure Unit | Cross-cutting error and retry behavior |
| INFRA-02 | Backend API Documentation & Local Setup Guide | Shared Infrastructure Unit | Shared developer enablement |
| INFRA-03 | Implement Comprehensive Test Coverage & TDD Setup | Shared Infrastructure Unit | Shared test foundation and quality gates |

## Unit Coverage Summary
### Generation Flow Unit
- Total stories: 6
- Mix: 3 backend stories, 3 frontend stories
- Outcome: complete generation workflow from prompt submission to audio download

### Analysis Flow Unit
- Total stories: 6
- Mix: 3 backend stories, 3 frontend stories
- Outcome: complete analysis workflow from audio upload to metric/result display

### Shared Infrastructure Unit
- Total stories: 3
- Mix: cross-cutting platform, documentation, and testing stories
- Outcome: common foundations that unblock parallel feature implementation

## Completeness Check
- All 15 V1 stories are assigned.
- No V2 stories are included in this mapping.
- No story is assigned to more than one unit.
