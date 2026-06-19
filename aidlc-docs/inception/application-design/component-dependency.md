# Component Dependency

## Dependency Principles
- Feature-first grouping with layered internals (UI -> API -> Orchestrator -> Domain -> Provider Adapter).
- Shared components are consumed across both generation and analysis flows.
- Dependencies are one-directional to reduce coupling and simplify testing.

## Dependency Diagram
```mermaid
flowchart LR
    subgraph FE["Frontend"]
        GenUI["Generation UI"]
        AnaUI["Analysis UI"]
    end

    subgraph API["API Layer"]
        GenCtrl["Generation Controller"]
        AnaCtrl["Analysis Controller"]
    end

    subgraph ORCH["Orchestration Services"]
        GenOrch["Generation Orchestrator"]
        AnaOrch["Analysis Orchestrator"]
    end

    subgraph DOM["Domain Services"]
        ScriptSvc["Script Service"]
        AudioSvc["Audio Service"]
        UploadSvc["Upload Service"]
        TranscribeSvc["Transcription Service"]
        AnalyzeSvc["Analysis Service"]
    end

    subgraph ADAPT["Provider Adapters"]
        LLMAd["LLM Adapter"]
        TTSAd["TTS Adapter"]
        STTAd["STT Adapter"]
    end

    subgraph SHARED["Shared Components"]
        ContractVal["Contract Validator"]
        ErrMap["Error Mapper"]
        CostEst["Cost Estimator"]
        Config["Provider Config"]
        ObsHook["Observability Hooks"]
    end

    GenUI --> GenCtrl --> GenOrch
    AnaUI --> AnaCtrl --> AnaOrch

    GenOrch --> ScriptSvc --> LLMAd
    GenOrch --> AudioSvc --> TTSAd
    ScriptSvc -. marker metadata .-> AudioSvc

    AnaOrch --> UploadSvc
    AnaOrch --> TranscribeSvc --> STTAd
    AnaOrch --> AnalyzeSvc --> LLMAd

    GenCtrl --> ContractVal
    AnaCtrl --> ContractVal

    GenOrch --> ErrMap
    AnaOrch --> ErrMap

    ScriptSvc --> CostEst
    AudioSvc --> CostEst
    TranscribeSvc --> CostEst
    AnalyzeSvc --> CostEst

    LLMAd --> Config
    TTSAd --> Config
    STTAd --> Config

    GenOrch --> ObsHook
    AnaOrch --> ObsHook
```

## Text Alternative
- Generation UI depends on Generation Controller, which depends on Generation Orchestrator.
- Script Service produces marker metadata that is consumed by Audio Service through the Generation Orchestrator contract.
- Analysis UI depends on Analysis Controller, which depends on Analysis Orchestrator.
- Generation Orchestrator depends on Script Service and Audio Service.
- Analysis Orchestrator depends on Upload, Transcription, and Analysis services.
- Script/Analysis services depend on LLM Adapter, Audio Service depends on TTS Adapter, and Transcription Service depends on STT Adapter.
- Controllers depend on Contract Validator.
- Orchestrators depend on Error Mapper and Observability Hooks.
- Domain services depend on Cost Estimator.
- Provider adapters depend on Provider Config.

## Dependency Matrix
| From | To | Type | Rationale |
|---|---|---|---|
| UI Components | Controllers | Direct call | Frontend invokes backend endpoints |
| Controllers | Contract Validator | Synchronous dependency | Enforce strict request/response schemas |
| Controllers | Orchestrators | Synchronous command dispatch | Keep handlers thin and stable |
| Orchestrators | Domain Services | Synchronous/queued command | Coordinate flow behavior |
| Domain Services | Provider Adapters | External integration | Isolate provider-specific logic |
| Orchestrators | Error Mapper | Mapping dependency | Stable error contracts |
| Script Service | Audio Service | Contract/data dependency | Marker-aware generation output feeds downstream audio synthesis input |
| Domain Services | Cost Estimator | Utility dependency | Cost transparency in responses |
| Provider Adapters | Provider Config | Config dependency | Centralized credentials/configuration |
| Orchestrators | Observability Hooks | Telemetry dependency | Operational visibility and diagnostics |

## Communication Patterns
- Request/response between UI and API boundary.
- Command-style orchestration inside backend services.
- Marker-aware handoff between script generation and audio generation inside the generation flow.
- Queue-compatible job boundaries for transcription/analysis tasks.
- Explicit status polling for long-running analysis flow.
