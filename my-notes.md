AI Doesn't read. These are my notes

AI Assisted coding vs AI-DLC

## Development Experience

### First Initial Pass Workflow

1. Create folders
2. Using AI-DLC, I need you to create an application that can create random sample voice conversations and that can also analyze voice conversations and generate metrics. The project should have the requirements below.
    - Simple frontend that allows to upload voice conversations. The user will also need a set of questions and/or metrics it wants answered.
    - Simple frontend that allows the user to upload a prompt explaining the type of conversation. Before the AI generates the audio, it returns a preview of the generated script and prompt. This preview will contain tone of voice and mood. It also contains the whole conversation. The user can edit it inline and then submit it to create the audio for download.
    - Project must use Test Driven Development.
    - Just do PCO a V1. Below are some requirements for V2:
        - Larger files
        - Different voices
        - Save metrics to database
        - Authentication
        - End to end and integration tests
        - Add exponential backoff
        - and more
4. Verify requirements
5. Start new chat
6. Approve & Continue
7. AI generates the `story-generation-plan.md`. This is how stories should be generated. It asked the below:
    1. Open story-generation-plan.md.
    2. Fill every [Answer]: field for Questions 1-8.
    3. Reply with done when complete
8. I filled 1-8 and replied done
9. AI generated `storage-generation-clarification-questions.md`. It wants me to fill out this document.
10. I used ChatGPT to help answer the questions. I answered questions and replied done.
11. Now approve the user stories planning. User Stories planning is now at the required approval gate. Please choose one:

    1. Request Changes
    2. Approve and Continue
12. I review the `story-generation-plan.md` document
13. New Chat
14. Approve and Continue
15. `stories.md` and `personas.md` generated
16. Review. Right now context window is at 32%
17. Make decision
    A. Request Changes — I'll adjust personas, stories, or scope based on your feedback
    B. Continue to Workflow Planning — Proceed to map out the build execution plan and phasing strategy
18. New Chat
19. I answered `Continue to Workflow Planning`
20. The AI did the following. Recommended plan summary:
    1. Execute: Application Design, Units Planning, Units Generation
    2. Execute: Functional Design, NFR Requirements, NFR Design, Infrastructure Design
    3. Execute: Code Generation, Build and Test (always)
    4. Skip: Reverse Engineering (greenfield, already not applicable)
    5. Risk level: Medium
    6. Extension compliance at this stage:
    7. Security Baseline: N/A (disabled)
    8. Property-Based Testing (partial mode): Compliant for Workflow Planning with stage-appropriate N/A items and no blocking findings
21. Only 15% context window used. Workflow planning is now complete. Now I have to review the `execution-plan.md`. What next:
    1. Request Changes
    2. Add Skipped Stages
    3. Approve and Continue to Application Design
22. New Chat
23. I `Approve and Continue to Application Design`
24. Only 12% context window used. AI starts the design phase. Now it is in Application Design input collection
25. I need to answer `application-design-plan.md`
    1. ChatGPT told me to answer C for question 1.
    2. The application design is based on how level design such as queues, logging, etc. It doesn't talk about technology. Just high level concept.
26. I answer `done`
27. `Application Design` done. Review `components.md`, `component-methods.md`, `component-dependency.md`, `application-design.md`.
28. `Request Changes` or `Approve and Continue to Units Planning`.
29. I choose to continue to planning units of work for parallelism. `Approve and Continue to Units Planning`.
30. Answer questions in `unit-of-work-plan.md`
    1. Asked ChatGPT for help with question 1. We both agree B is the best choice because it balances MVP and managing complexity.
31. Reply `done`
32. Unit of work plan complete. Now request changes or `Approve and Continue to Units Generation`.
33. Approved
34. Review `unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`, and `unit-of-work-plan.md`.
35. `Request Changes` or `Approve and Continue to Functional Design`.
36. Asked clarifying questions about cost estimate and found out cost estimate is built into application.
37. I ask it to update requirements for cost estimate documentation.
38. `Request Changes` or `Approve and Continue to Functional Design`.
39. Now in `Construction` phase.
40. Answer the `generation-flow-unit-functional-design-plan.md` questions.
41. Answered questions and type `done`
42. `generation-flow-unit-functional-design-clarification-questions.md` generated.
43. I answered questions and submitted `done`.
44. AI completed functional design and generated artifacts
    - Defined a full business state model from prompt draft through script approval, audio generation, and retry handling in business-logic-model.md
    - Documented validation, structure, authoritative submit payload, voice-selection, retry, and cost-display rules in business-rules.md
    - Modeled domain entities and relationships for prompt request, preview, edited draft, approved snapshot, audio result, and session lifecycle in domain-entities.md
    - Defined frontend component hierarchy, workflow interactions, form validation boundaries, and API integration points in frontend-components.md
45. Next
    1. Request Changes - Ask for modifications to the functional design based on your review
    2. Continue to Next Stage - Approve functional design and proceed to NFR Requirements - Generation Flow Unit
46. Context used is 33%
47. New chat
48. I select `Continue to Next Stage`.
49. NFR Requirements - Generation Flow Unit. `aidlc-docs/construction/plans/generation-flow-unit-nfr-requirements-plan.md` generated.
50. I answer questions and type `done`
51. `aidlc-docs/construction/plans/generation-flow-unit-nfr-requirements-clarification-questions.md` created.
51. I answer questions and type `done`
52. NFR requirements generated:
    - aidlc-docs/construction/generation-flow-unit/nfr-requirements/nfr-requirements.md
    - aidlc-docs/construction/generation-flow-unit/nfr-requirements/tech-stack-decisions.md
53. Now review and if choose `NFR Design - Generation Flow Unit` is ready.
    1. 🔧 Request Changes - Ask for modifications to the NFR requirements based on your review
    2. ✅ Continue to Next Stage - Approve NFR requirements and proceed to NFR Design - Generation Flow Unit
54. I select `Continue to Next Stage`
55. Now designing the NFRs.
56. Design plan generated `aidlc-docs/construction/plans/generation-flow-unit-nfr-design-plan.md`
57. Answer the questions and submit `done`
58. NFR design complete
    - aidlc-docs/construction/generation-flow-unit/nfr-design/logical-components.md
    - aidlc-docs/construction/generation-flow-unit/nfr-design/nfr-design-patterns.md
58. I approve NFR design. `Continue to Next Stage` Infrastructure Design - Generation Flow Unit.
59. Answer `aidlc-docs/construction/plans/generation-flow-unit-infrastructure-design-plan.md` questions.
60. Infrastructue design complete
    - aidlc-docs/construction/generation-flow-unit/infrastructure-design/deployment-architecture.md
    - aidlc-docs/construction/generation-flow-unit/infrastructure-design/infrastructure-design.md
61. Code generation plan generated `aidlc-docs/construction/plans/generation-flow-unit-code-generation-plan.md`
62. Review and approve.
63. Code generation now complete. I can ask for new changes or proceed to next stage. 39% context used
64. New Chat
65. I say `Continue to Next Stage` Approve code generation and proceed to Build and Test.
66. Now need to decide if the build and test is good. Should we proceed to Operations? 
    - Request Changes - Ask for modifications to the build and test instructions based on your review
    - Approve & Continue - Approve build and test results and proceed to Operations
67. I `Approve & Continue` to Operations
68. COMPLETE

#### First Pass Statistics

- About 50% of my Copilot monthly pro subscription is used on generating all docs.
- Adoubt 25% of my Copilot monthly pro subscription is used on writing the code

### Second Pass: Missing Stories
VERY IMPORTANT. USER STORIES WERE MISSING. THE ONLY PROMPT THAT WORKED TO RECOVER IS THE ONE BELOW

text
```
I need to go through the AI-DLC for the analysis and infra stories
```

Notice a few things:

- I specify AI-DLC
- Originally AI-DLC split the units by common (infra), audio analysis, and audio generation
- I specify the missing units
- If I just tell it to implement the missing units without specifying AI-DLC, it will automatically generate the requirements documentation and write code. It won'ttake me through the construction design phase and ask me questions.

#### Second Pass Workflow
1. Functional design
2. Non functional requirements for infra and analysis units.
3. Requirements generated
4. Use requirements to do the non functional design for infra and analysis units.
5. Confirm Generate code
6. It generated the plan: Generate code part 1.
7. The steps are similar to the steps for the generation flow. Just answer questions and proceed.
8. Now proceed to Generate code part 2: the acutal code generation

NOTE: ALL CODE IMPLEMENTED, BUT IT MOCKED AI CALLS INSTEAD OF USING ACTUAL OPEN AI PROVIDER

### Third Pass Workflow: Remove Generated Code

Prompt
```text
ai-dlc remove all generated code and update the audit, checklist, etc appropriately. Keep the docs so I can generate the code later
```

It did two things:

1. Removed code
2. Updated the `audit.md`

What I learned:

1. The AI will flow the documents for the most part
2. It generated mock code because even though multiple documentation said not to mock, there was one area that referenced mocking. This section wasn't explicit enough about when to use mocking.
3. Read all documentation very carefully before implementing code
4. Use AI to review docs before implementing code
5. You can ask the AI what went wrong and for help in general.

NOTE: Since AI is non deterministic, don't rely on the same prompt to work perfectly everytime. This is shown later when defects are opened.

### Fourth Pass Workflow: Fix Bug Vibe Coded Way

Prompt
```text
when running backend

voice-metrics/node_modules/fastify/lib/route.js:431
              throw new FST_ERR_SCH_VALIDATION_BUILD(opts.method, url, error.message)
                    ^
FastifyError [Error]: Failed building the validation schema for POST: /api/generation/script-jobs, due to error schema is invalid: data/required must be array
```

Pros
- Worked
- Fast and efficient

Cons
- May not always work. Might get stuck where AI fixes problem, but breaks something else
- Cause document drift. In AI-DLC document is the source of truth not code.

### Fifth Pass Workflow: Open Defect

Prompt
```text
This is an existing ai-dlc project I need to open a defect. Right now the generated script is listing out the script and the voice just reads it like a story. It should be two people talking and interacting. Different voices not the same voice. It should be a natural conversation between two people
```

- Notice this prompt is less sophisticated than upcoming `seventh pass workflow`. However, it still correctly opens the defect. Since AI is non deterministic, you can't relay on a prompt like this.
- Similar to the seventh pass but I didn't document.

### Sixth Pass Workflow: Open Defect - Maximum Call Stack Exceeded

Prompt
```text
This is an existing ai-dlc project I need to open a defect. Right now when I select transcribe. I get an error. The error says maximum call stack exceeded
```

NOTE: Had to revert because it did a full brownfield reverse engineer. This should not happen once ai-dlc is already initialized

### Seventh Pass Workflow: Open Defect - Maximum Call Stack Exceeded Part 2

Prompt
```text
This is an existing ai-dlc project I need to open a defect

## Constraints
- Use the existing aidlc-docs/ as reference
- DON'T brownfield
- DON'T reverse engineer, use the existing aidlc-docs

## Error:
Right now when I select transcribe. I get an error. The error says maximum call stack exceeded
```

1. The AI says it references the `ai-dlc`
2. The AI says the welcome to `ai-dlc`
3. It generates the below:
    - aidlc-docs/inception/plans/analysis-transcription-defect-intake-plan.md
    - aidlc-docs/inception/requirements/analysis-transcription-defect-questions.md
4. I have to answer the questions. Notice that questions aren't always generated for defects
    - I made a mistake. It's when I click `Upload audio`. I clarified in the questions markdown.
    - I specify to generate requirements before implementation.
5. Type `done` in chat.
6. It generated `aidlc-docs/inception/requirements/analysis-upload-defect-requirements.md`.
7. I enter `Approve & Continue`
8. This updates the audit trail
9. It says that it opened and closed the defect, but I need it to plan and implement.
10. I tell it to plan the fix
11. It generates the plan
    - It says, "likely root cause is the spread-based base64 conversion in [analysis-api.ts](apps/frontend/src/lib/api/analysis-api.ts), which can trigger maximum call stack exceeded"
    - It generates `aidlc-docs/inception/plans/analysis-upload-defect-execution-plan.md`
12. I type `Approve & Continue` to continue to code generation
13. Human in the loop testing
14. Bug is still happening. I enter, `"Maximum call stack size exceeded" still happening`
15. AI fixes and update docs and code files.

### Eighth Pass Workflow: Open Defect - upload-jobs "Request body is too large"

Prompt
```text
This is an existing ai-dlc project I need to open a defect

## Constraints
- Use the existing aidlc-docs/ as reference
- DON'T brownfield
- DON'T reverse engineer, use the existing aidlc-docs

## Error:
When clicking `Upload audio`, `api/analysis/upload-jobs` returns `Request body is too large`

{
    "status": 500,
    "code": "PROVIDER_UNAVAILABLE",
    "message": "Request body is too large",
    "requestId": "4ede8be3-9b31-480e-8cd1-ce495dcc544f",
    "retryable": false
}
```

1. Creates documents. It creates the requirements the plan needs to follow
    - aidlc-docs/inception/requirements/analysis-upload-request-body-too-large-defect-requirements.md
    - aidlc-docs/inception/plans/analysis-upload-request-body-too-large-defect-execution-plan.md
2. I type `Approve & Continue` to approve this defect intake and proceed to Code Generation planning for the fix
3. It generates the code generation plan `aidlc-docs/construction/plans/analysis-upload-request-body-too-large-code-generation-plan.md`
4. I type `Continue to Next Stage`
5. It generates the code
6. Human in the loop test
7. Complete

### Small Fix
There is a small manual fix that doesn't require ai-dlc. `apps/backend/src/lib/providers/stt-provider-client.ts` should use `response_format: "json"` instead of `response_format: "verbose_json"`.

### Ninth Pass Workflow: New User Story - The audio generation should have dynamic tone and mood.

Prompt
```text
This is an existing ai-dlc project I need to create a new user story

## Constraints
- Use the existing aidlc-docs/ as reference
- DON'T brownfield
- DON'T reverse engineer, use the existing aidlc-docs

## Story:
This is a new user story. when generating audio, it shouldn't have a static tone and mood. In real life conversations shift tone and mood. The tone and mood should be pulled from the script. When the script is generated it should already have the markers that say when the tone and mood change and which speaker to apply the tone and mood to.
```

1. AI generates the user story by updating the `stories.md`. It then generates `requirements.md` based on the story and then creates a plan for implementing the requirements, `aidlc-docs/inception/plans/dynamic-tone-mood-story-generation-plan.md`.
2. I type, `Approve & Continue` - Approve this story update and proceed to Workflow Planning
3. Generated execution plan. This is a plan on how to implement the story `aidlc-docs/inception/plans/dynamic-tone-mood-execution-plan.md`
    1. Execute application design
    2. Functional design
    3. Non functional requirements
    4. Non functional design
    5. Code generation plan
    6. Code generation
4. I type, `Approve & Continue` - Approve Workflow Planning and proceed to Application Design
5. It designs the application (the one story slice)
6. I type, `Approve & Continue` - Approve design and proceed to Functional Design
7. Functional Design complete
8. I type, `Continue to Next Stage` - Approve functional design and proceed to NFR Requirements
9. NFR requirements complete
10. I type, `Continue to Next Stage` - Approve NFR requirements and proceed to NFR Design
11. NFR Design done
12. I type, `Continue to Next Stage` - Approve NFR design and proceed to Infrastructure Design
13. Infrastructure design completed
14. Since context window only has 40% left, I start a new chat
15. I type, `Continue to Next Stage` - Approve infrastructure design and proceed to Code Generation
16. The code generation plan is created
17. I type, `Approve & Execute Part 2` - Approve the plan and proceed to implementation
18. Code implemented
19. `Continue to Next Stage` - Approve code generation and proceed to Build and Test
20. Build and test complete
21. Approve operation
22. Operation complete
23. Wasn't implemented to my liking. I had it remove the manual mood controls and just base it on the script. I probably could have cut this off before code, but I started rushing here.
24. Code change not working
25. New time to add a new story

### Tenth Pass Workflow: New User Story - The audio generation should have dynamic tone and mood follow up.

Prompt
```text
This is an existing ai-dlc project I need to create a new user story

## Constraints
- Use the existing aidlc-docs/ as reference
- DON'T brownfield
- DON'T reverse engineer, use the existing aidlc-docs

## Story:
This is a new user story. It is a followup to the generate audio story. Fix the tone and mood. The added controls are confusing. The added validation is confusing. Tone and mood should be derived from the context of the script. It should be dynamic. If a change of tone is mentioned in the script, this should affect the audio.
```

1. AI generates the user story by updating the `stories.md`. It then generates `requirements.md` based on the story and then creates a plan for implementing the requirements, `aidlc-docs/inception/plans/context-derived-tone-mood-story-generation-plan.md`.
2. It recommended that I skip inception steps, but I can do what I want. This is shown in `aidlc-docs/inception/plans/context-derived-tone-mood-execution-plan.md`
3. Just repeat all the stages.

Sample from Codex
```text
# 📋 Workflow Planning Complete

I've created a comprehensive execution plan based on:
- Your request: add a follow-up generation story that makes tone and mood script-derived and removes confusing standalone expressive controls
- Existing system: the current AI-DLC artifacts already define the Generation Flow Unit, shared marker-aware contracts, and the prior dynamic tone/mood continuation
- Requirements: the latest refinement makes the script the source of truth for expressive changes and narrows validation to actionable script or derivation failures
- User stories: `GEN-05B` extends the existing generation epic without introducing new unit boundaries

**Detailed Analysis**:
- Risk level: Medium
- Impact: user-facing generation UX and validation behavior change across frontend/backend boundaries, but no new top-level architecture or infrastructure is required
- Components affected: generation frontend preview/edit flow, generation backend derivation/validation path, shared generation contracts, and generation-focused tests

**Recommended Execution Plan**:

I recommend executing 5 stages:

🔵 **INCEPTION PHASE:**
1. Functional Design - *Rationale:* Script-authoritative derivation rules, preview refresh behavior, and validation changes need explicit behavioral design.
2. NFR Requirements - *Rationale:* Backward compatibility, derivation determinism, failure clarity, and regression obligations should be captured before implementation.
3. NFR Design - *Rationale:* The NFR decisions should be translated into concrete validation, stale-state replacement, and failure-messaging patterns.

🟢 **CONSTRUCTION PHASE:**
4. Code Generation - *Rationale:* Implementation planning and generation are mandatory after design approvals.
5. Build and Test - *Rationale:* Verification instructions and regression coverage are mandatory workflow outputs.

Skipped stages:
- Application Design: existing Generation Flow Unit boundaries are already sufficient
- Units Planning / Units Generation: no new decomposition is required
- Infrastructure Design: no infrastructure changes are implied by this follow-up

> Please examine the execution plan at: `aidlc-docs/inception/plans/context-derived-tone-mood-execution-plan.md`

This is my recommended execution path, but you remain in control. You can approve this plan as-is, request changes to the recommended stages, or ask to include a stage I recommended skipping.
```

## Last Phase Operation (Future)
In this ruleset, the planned Operations phase is meant to cover production-running concerns after build/test, including:

- Deployment planning and execution
- Monitoring and observability setup
- Incident response procedures
- Maintenance and support workflows
- Production readiness checklists
- Source: operations.md

Practically, that likely means future AI-DLC versions would guide tasks like release workflows, environment promotion, alert/runbook setup, rollback strategy, on-call handoff, and ongoing ops hygiene.

## Key Take Aways

- Always review
- Have AI review
- Be very specific since AI is non deterministic
- Pay special attention to `aidlc-state.md` and `audit.md`
- If the AI reverse engineers or generates a lot of documentation for a project that already uses ai-dlc, your prompt might be wrong.
- I used Codex 5.4 medium and GitHub Copilot auto
- Each unit gets its own `code` folder. These are documents that track code changes
- When implementing a defect, the workflow is much shorter
- When implementing a story or a new version, you have to go through the whole inception and construction phase
- You can specify how features are tracked for all time. You can do it for each story, but I split it by unit: shared code, voice generation, and voice analysis
- For right now ai-dlc seems to work better in chunks instead of one story at a time. You almost review just as much documentation for one story vs a large chunk of stories like moving from v1 to v2
- GitHub metrics will no longer be the same. This is collaborative and not about commiting.
- Who is accountable now?
- Team should be working together to answer questions
- This should a buy in from everyone. We can have one person doing AI assisted programming while one person does AI-DLC. It doesn't work like that. AI-DLC looks like one person typing in answers while collaborating with the whole team.
- Speckit is less of a takeover and more feature based. It doesn't take over the whole process.
- Some suggest using AI-DLC when the vision isn't really clear. It helps you work through a lot of questions.

## Terminology

- NFR Requirements - Non functional requirements. Basically technical constraints like how long a response from the server should take.
- FR Requirements - Functional requirements. Basically what happens when a user takes an action.
- Telling ai-dlc to reference existing docs instead of reverse engineering might use more tokens.

## AI-DLC Flow
aidlc-state.md and audit.md are updated at each step. This is so the AI keeps track of project.

## Aditional Learning

- Property-Based Testing
- Persona-Based stories

## Persona Mapping

Given your earlier answer ("This is feature based"), the most consistent response is usually:

**[Answer]: C) Persona mapping only at epic/feature-group level, not every story**

### Why C fits a feature-based approach

In a feature-based decomposition, stories are often split by technical or functional slices:

* Search API
* Search UI
* Caching
* Validation
* Export service
* Reporting backend

If you require persona mapping on every story (A), you'll end up forcing artificial mappings on many technical implementation stories.

Example:

**Feature: Travel Budget Planner**

* Epic persona: Traveler planning a trip
* Story: Create SQLite repository for budget persistence
* Story: Implement Excel export service
* Story: Add caching layer

Those implementation stories don't really belong to different personas. They're supporting work for the feature.

### Why not A?

A is closer to classic user-story discipline:

> As a Traveler, I want ...

But it becomes burdensome when:

* Stories are technical
* Stories are infrastructure
* Stories are refactoring
* Stories are testing tasks

You spend time maintaining persona metadata that adds little value.

### Why not B?

B creates ambiguity:

> What exactly counts as "user-facing"?

Different teams will classify stories differently.

### Why not D?

If AI-DLC is trying to maintain traceability from requirements to implementation, removing personas entirely loses useful context.

### Suggested rationale

You could answer:

> **[Answer]: C**
>
> Persona mapping is required at the epic/feature-group level. Individual stories inherit persona context from their parent feature and do not need separate persona assignments unless a story explicitly serves a different persona. This keeps traceability while avoiding unnecessary persona tagging on technical implementation stories.

That gives a clear, enforceable rule that aligns well with a feature-based workflow.