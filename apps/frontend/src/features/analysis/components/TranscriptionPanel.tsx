export function TranscriptionPanel(props: {
  transcriptText: string;
  warning?: string;
  onTranscribe: () => void;
  hasUpload: boolean;
}): JSX.Element {
  return (
    <div className="stack">
      <button
        className="button"
        data-testid="analysis-transcribe-button"
        disabled={!props.hasUpload}
        type="button"
        onClick={props.onTranscribe}
      >
        Transcribe upload
      </button>
      {props.warning ? <p className="error">{props.warning}</p> : null}
      {props.transcriptText ? <div className="script-card">{props.transcriptText}</div> : null}
    </div>
  );
}
