import { CloseIcon } from './Icons.jsx';
import { buildTriggerBody } from '../api/workflow.js';

// Tạm thời chỉ cho test happy path. Đặt false để hiện lại các chế độ lỗi và gọi API thật.
const HAPPY_PATH_ONLY = true;

const ALL_MODES = [
  { id: 'mock-success', label: 'Mock: happy path (trigger thành công, get result có dữ liệu)' },
  { id: 'mock-failed', label: 'Mock: trigger chạy xong nhưng Failed' },
  { id: 'mock-error', label: 'Mock: lỗi server (500)' },
  { id: 'live', label: 'Gọi API thật' }
];
const MODES = HAPPY_PATH_ONLY ? ALL_MODES.slice(0, 1) : ALL_MODES;

const FIELDS = [
  { key: 'triggerUrl', label: 'Trigger URL (POST)' },
  { key: 'caseId', label: 'inputs.caseId' },
  { key: 'policynumber', label: 'inputs.policynumber' },
  { key: 'requestId', label: 'inputs.requestId' },
  { key: 'correlationId', label: 'inputs.correlationId' },
  { key: 'inputSchemaVersion', label: 'inputSchemaVersion' },
  { key: 'initiatedBy', label: 'initiatedBy' },
  { key: 'getUrl', label: 'Get result URL (GET)' }
];

export default function ConfigPanel({ config, onChange, onClose }) {
  const body = JSON.stringify(buildTriggerBody(config), null, 2);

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
        <p className="hint">
          {'{{$guid}}'} ở correlationId tự sinh GUID mới mỗi lần trigger. Get result URL dùng{' '}
          {'{workflowRunId}'} làm chỗ điền mã run; API này chưa implement nên Mock đang trả dữ liệu mẫu.
        </p>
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
