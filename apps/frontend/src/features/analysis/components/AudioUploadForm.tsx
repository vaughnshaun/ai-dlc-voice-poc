export function AudioUploadForm(props: {
  onFileChange: (file: File | null) => void;
  fileName: string;
  onSubmit: () => void;
}): JSX.Element {
  return (
    <div className="stack">
      <label className="stack">
        Audio file
        <input
          data-testid="analysis-file-input"
          type="file"
          accept="audio/*"
          onChange={(event) => props.onFileChange(event.target.files?.[0] ?? null)}
        />
      </label>
      <p className="muted">{props.fileName || "No file selected yet."}</p>
      <button
        className="button primary"
        data-testid="analysis-upload-button"
        disabled={!props.fileName}
        type="button"
        onClick={props.onSubmit}
      >
        Upload audio
      </button>
    </div>
  );
}
