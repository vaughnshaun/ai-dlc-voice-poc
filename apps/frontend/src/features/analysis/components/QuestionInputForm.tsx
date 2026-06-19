export function QuestionInputForm(props: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
}): JSX.Element {
  return (
    <div className="stack">
      <label className="stack">
        Questions or metrics
        <textarea
          data-testid="analysis-questions-textarea"
          rows={6}
          value={props.value}
          onChange={(event) => props.onChange(event.target.value)}
          placeholder="One question per line. Up to 5 lines."
        />
      </label>
      <button
        className="button primary"
        data-testid="analysis-run-button"
        disabled={props.disabled}
        type="button"
        onClick={props.onSubmit}
      >
        Run analysis
      </button>
    </div>
  );
}
