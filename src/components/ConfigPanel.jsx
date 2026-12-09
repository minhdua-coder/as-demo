import { CloseIcon } from './Icons.jsx';

const MODES = [
  { id: 'mock-success', label: 'Mock: thành công (200 OK)' },
  { id: 'mock-error', label: 'Mock: lỗi server (500)' },
  { id: 'live', label: 'Gọi API thật' }
];

const FIELDS = [
  { key: 'url', label: 'URL (POST)' },
  { key: 'caseDocumentVersionId', label: 'caseDocumentVersionId' },
  { key: 'workflowRunId', label: 'workflowRunId' },
  { key: 'referenceData', label: 'referenceData' }
];

export default function ConfigPanel({ config, onChange, onClose }) {
  const body = JSON.stringify(
    {
      caseDocumentVersionId: config.caseDocumentVersionId,
      workflowRunId: config.workflowRunId,
      referenceData: config.referenceData
    },
    null,
    2
  );
  const hasBrunoVars = /\{\{.*\}\}/.test(body);

  return (
    <div
      className="panel"
      role="dialog"
      aria-label="Cấu hình request"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div className="panel-head">
        <h2>Cấu hình request</h2>
        <button type="button" className="icon-btn plain" aria-label="Đóng cấu hình" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className="stack-4">
        {FIELDS.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={`cfg-${f.key}`}>{f.label}</label>
            <input
              id={`cfg-${f.key}`}
              type="text"
              className="input mono"
              value={config[f.key]}
              onChange={(e) => onChange({ [f.key]: e.target.value })}
            />
          </div>
        ))}
        {hasBrunoVars && (
          <p className="hint">
            Giá trị dạng {'{{…}}'} là biến của Bruno. Khi gọi API thật, thay bằng giá trị thật.
          </p>
        )}
      </div>

      <div className="field">
        <span className="label">Body (JSON)</span>
        <pre className="code">{body}</pre>
      </div>

      <fieldset className="radio-group">
        <legend>Chế độ</legend>
        {MODES.map((m) => (
          <label className="radio-row" key={m.id}>
            <input
              type="radio"
              name="mode"
              checked={config.mode === m.id}
              onChange={() => onChange({ mode: m.id })}
            />
            {m.label}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
