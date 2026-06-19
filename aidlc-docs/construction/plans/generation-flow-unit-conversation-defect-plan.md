# Code Generation Plan - Generation Flow Conversation Defect

## Plan Execution Checklist
- [x] Step 1: Reconfirm defect scope, affected runtime paths, and existing generation contracts.
- [x] Step 2: Add script-format parsing and validation rules that enforce a true two-speaker conversational structure.
- [x] Step 3: Strengthen preview generation so provider prompts and service normalization favor natural back-and-forth dialogue instead of narration.
- [x] Step 4: Replace single-pass single-voice synthesis with per-speaker synthesis and combined multi-voice audio output.
- [x] Step 5: Update or add backend and frontend-facing tests for conversation validation, prompt normalization, and multi-voice planning behavior.
- [x] Step 6: Run targeted verification, then update the plan and audit trail with completion details.

---

## Single Source of Truth
This plan is the single source of truth for the conversation-generation defect fix within the Generation Flow Unit.

## Defect Scope
- User-facing issue: generated audio sounds like one narrator reading a script instead of two people speaking naturally.
- Behavioral expectation: generated scripts should read like a natural dialogue, and synthesized audio should use distinct voices for Speaker A and Speaker B.
- Primary code areas:
  - `apps/backend/src/features/generation/`
  - `apps/backend/src/lib/providers/`
  - `apps/backend/src/test/`
  - `apps/frontend/src/features/generation/` (only if runtime request defaults need alignment)

## Constraints
- Keep application code in the workspace root, never in `aidlc-docs/`.
- Preserve existing Generation Flow contracts unless a code-level incompatibility is required.
- Respect partial Property-Based Testing enforcement already recorded in `aidlc-state.md`.

## Completion Notes
- Implemented strict two-speaker parsing and alternating-turn validation for preview normalization and edited-script audio requests.
- Updated provider prompting to ask for natural, direct dialogue without narration or stage directions.
- Replaced single-voice full-script TTS with per-turn TTS synthesis using distinct speaker voices and a stitched WAV response.
- Updated generation UI requests to prefer WAV output so the multi-voice stitched path is used consistently.
- Verified with backend tests, frontend tests, and full workspace typecheck.
