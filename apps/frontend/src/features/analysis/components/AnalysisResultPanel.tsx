import type { AnalysisJobResult } from "@voice-metrics/contracts";

export function AnalysisResultPanel(props: {
  result: AnalysisJobResult | null;
  onExport: () => void;
  exportText: string;
}): JSX.Element {
  return (
    <div className="stack">
      <h3>Results</h3>
      {props.result ? (
        <>
          <p>{props.result.summary}</p>
          <ul>
            {props.result.answers.map((answer) => (
              <li key={answer.question}>
                <strong>{answer.question}</strong>: {answer.answer}
              </li>
            ))}
          </ul>
          <ul>
            {props.result.metrics.map((metric) => (
              <li key={metric.name}>
                <strong>{metric.name}</strong>: {metric.value} ({metric.description})
              </li>
            ))}
          </ul>
          <button className="button" data-testid="analysis-export-button" type="button" onClick={props.onExport}>
            Export plain text
          </button>
          {props.exportText ? <div className="script-card">{props.exportText}</div> : null}
        </>
      ) : (
        <p className="muted">Your analysis summary, answers, and metrics will appear here.</p>
      )}
    </div>
  );
}
