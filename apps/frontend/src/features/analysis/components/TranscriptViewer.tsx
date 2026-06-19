export function TranscriptViewer(props: { transcriptText: string }): JSX.Element {
  return (
    <div className="stack">
      <h3>Transcript</h3>
      <div className="script-card">{props.transcriptText || "No transcript available yet."}</div>
    </div>
  );
}
