# Cost Guidance

## Purpose
This document explains how developers should reason about Voice Metrics V1 cost in local demos, internal demos, and production-style usage.

It complements the in-application Cost Estimator by documenting:
- what costs are included in V1 estimates
- what costs are not included
- how free-tier usage differs from paid-tier usage
- how to model demo versus production spending

## V1 Cost Estimator Scope
The V1 Cost Estimator is intended to estimate external provider usage only.

Included cost categories:
- LLM usage for script generation
- LLM usage for transcript analysis
- TTS usage for audio generation
- STT usage for audio transcription

Excluded cost categories:
- frontend hosting
- backend hosting and compute
- network egress
- logging and observability platform charges
- future database/storage charges
- developer time and support cost

## Free Tier vs Paid Tier
### Free Tier Mode
Free tier usage is possible only when the selected providers offer enough free credits, trial credits, or low-volume allowance.

Developer expectations in free tier mode:
- good for local development and short demos
- suitable for low request volume only
- may be limited by rate caps, monthly credits, or degraded model/provider choices
- may stop working unexpectedly when credits expire

Recommended use cases:
- local developer setup
- stakeholder walkthroughs with a few example runs
- UI and contract validation before production decisions

### Paid Tier Mode
Paid tier usage begins when provider free allowances are exhausted or when the project intentionally selects higher-capability providers.

Developer expectations in paid tier mode:
- reliable access for repeated demos and production workloads
- better scalability and fewer rate-limit constraints
- predictable billing only if request patterns are tracked and bounded

Recommended use cases:
- repeated internal demos
- external customer demos
- production environments
- load, integration, and acceptance testing with real providers

## Demo Cost Model
Demo cost should be estimated per session and per prepared script/audio workflow.

### Typical Demo Activities
- generate one or more scripts from prompts
- revise and regenerate one or more audio outputs
- upload one or more short audio clips
- transcribe and analyze a small number of sample conversations

### Demo Cost Drivers
- number of prompts submitted to script generation
- average generated conversation length
- number of audio regenerations
- average audio duration
- number of uploaded recordings
- average uploaded recording duration
- number of analysis questions per recording

### Demo Planning Guidance
Use the following questions to estimate a demo session:
- How many generation runs will the presenter perform live?
- How many analysis runs will the presenter perform live?
- Will the presenter regenerate audio multiple times?
- Will the analysis use one short sample or several recordings?

A demo budget is best expressed as:
- cost per generation run
- cost per analysis run
- total estimated cost for one demo session
- total estimated cost for all planned demo sessions

## Production Cost Model
Production cost should be estimated as a recurring usage model rather than a single-session estimate.

### Production Cost Drivers
- requests per day for generation
- requests per day for transcription
- requests per day for analysis
- average token volume per LLM operation
- average audio seconds for TTS output
- average audio seconds for STT input
- retry frequency caused by user behavior or provider failures
- peak concurrency and rate-limit pressure

### Production Planning Guidance
Production budgeting should include:
- average daily usage
- peak daily usage
- monthly usage forecast
- error/retry overhead
- contingency margin for prompt growth, longer recordings, and adoption increase

A production budget is best expressed as:
- estimated cost per operation type
- estimated daily total
- estimated monthly total
- high-usage monthly total with safety margin

## Estimation Formula Framework
Provider-specific prices are not fixed in this document because V1 has not yet selected final vendors.

Developers should calculate costs using current vendor pricing and these formulas:

## Actual Provider Pricing Snapshot (OpenAI)
This project's design defaults currently point to OpenAI for LLM and TTS in V1 planning artifacts.

Pricing snapshot date:
- 2026-06-18 (UTC)

Primary pricing sources:
- https://developers.openai.com/api/docs/pricing
- https://openai.com/api/pricing/

### OpenAI text model examples (standard rates, per 1M tokens)
- gpt-5.4:
	- input: $2.50
	- cached input: $0.25
	- output: $15.00
- gpt-5.4-mini:
	- input: $0.75
	- cached input: $0.075
	- output: $4.50

### OpenAI speech/transcription examples
- gpt-4o-transcribe: $0.006 per minute (published transcription rate)
- gpt-4o-mini-transcribe: $0.003 per minute (published transcription rate)
- gpt-realtime-whisper: $0.017 per minute (published realtime transcription rate)

### OpenAI realtime voice example (for voice-agent style flows)
- gpt-realtime-2 audio:
	- input: $32.00 per 1M audio tokens
	- cached input: $0.40 per 1M audio tokens
	- output: $64.00 per 1M audio tokens

### Important pricing notes
- Prices can change. Re-verify directly from source URLs before demos, procurement, or production approval.
- Some service modes (for example Batch/Flex/Priority or regional processing) may apply discounts or uplifts relative to standard rates.
- If you use a different provider mix (for example OpenAI LLM plus non-OpenAI TTS/STT), use this section as a template and add provider-specific rows with source URLs and verification date.

### Script Generation
`script_generation_cost = llm_input_tokens * llm_input_price + llm_output_tokens * llm_output_price`

### Audio Generation
`audio_generation_cost = generated_audio_seconds * tts_price_per_second`

### Transcription
`transcription_cost = uploaded_audio_seconds * stt_price_per_second`

### Analysis
`analysis_cost = llm_input_tokens * llm_input_price + llm_output_tokens * llm_output_price`

### Total Request Cost
`total_request_cost = script_generation_cost + audio_generation_cost + transcription_cost + analysis_cost`

Not every request will use every component. Developers should sum only the operations used by that workflow.

## Scenario Templates
### Local Developer Demo
Assumptions:
- low volume
- short audio clips
- small number of questions
- manual operation by one developer

Budget approach:
- estimate per single workflow run
- multiply by number of expected demo runs
- verify whether current provider free credits fully cover usage

### Internal Team Demo
Assumptions:
- repeated runs across a few team members
- moderate script experimentation
- a small set of analysis samples reused across sessions

Budget approach:
- assume paid usage unless free credits are verified
- include regeneration overhead and repeated stakeholder walkthroughs

### Production Pilot
Assumptions:
- real users or pilot participants
- repeated daily usage
- mixed generation and analysis traffic
- higher retry and support overhead

Budget approach:
- produce daily and monthly estimates
- add margin for error retries, prompt growth, and longer recordings
- review provider rate limits and paid tier thresholds before launch

## Developer Operating Guidance
Before enabling a real environment, developers should document:
- selected providers for LLM, TTS, and STT
- whether each provider has a free tier, trial credit, or only paid usage
- current pricing source URL or vendor billing reference
- estimated cost per core workflow
- expected monthly volume by environment: local, demo, staging, production

## Recommended V1 Guardrails
To keep cost predictable in V1:
- cap prompt length and question count
- cap upload size and practical audio duration
- show per-request estimated cost in the UI/API response
- log estimated provider cost per workflow
- require explicit user retry instead of hidden automatic retries
- document demo usage budgets before stakeholder sessions

## Relationship to Runtime Cost Estimation
The in-app Cost Estimator answers:
- "What did this request approximately cost in external provider usage?"

This document answers:
- "What should we expect this environment or usage pattern to cost overall?"

Both are needed:
- runtime estimates help end users and developers understand individual operations
- this guidance helps developers budget environments and choose providers
