# Generation Flow Unit Functional Design Clarification Questions

I detected one ambiguity that must be resolved before generating functional design artifacts.

## Ambiguity 1: Authoritative Input for Audio Generation
You answered:
- Q2: B) Tone/mood selection only; script wording is secondary
- Q7: Custom iterative editing where final edited script is submitted only on explicit user submit

These responses conflict with each other and with story intent that users edit the full script before audio generation.

## Question 1
What should be the authoritative input for final audio generation in V1?

A) Script text only (tone/mood are display metadata)
B) Tone/mood only (script can be ignored for generation decisions)
C) Script + tone + mood all required and submitted together
D) Script required; tone/mood only influence voice style selection
E) Other (describe after [Answer]:)

[Answer]: D

## Question 2
How should the generation workflow handle user edits before audio submit?

A) User can iteratively edit script and tone/mood; final submit sends all final values together
B) User edits script for display only; submit uses tone/mood only
C) User edits tone/mood only; script is regenerated on submit
D) Script is locked after first preview; only tone/mood are editable
E) Other (describe after [Answer]:)

[Answer]: A

## Completion
Please fill both [Answer] fields and reply with `done`.
