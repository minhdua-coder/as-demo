import { CloseIcon } from './Icons.jsx';
import { buildTriggerBody } from '../api/workflow.js';

const FIELDS = [
  { key: 'triggerUrl', label: 'Trigger URL (POST)' },
  { key: 'caseId', label: 'inputs.caseId' },
  { key: 'policynumber', label: 'inputs.policynumber' },
  { key: 'requestId', label: 'inputs.requestId' },
  { key: 'correlationId', label: 'inputs.correlationId' },
  { key: 'inputSchemaVersion', label: 'inputSchemaVersion' },
  { key: 'initiatedBy', label: 'initiatedBy' },
  { key: 'getUrl', label: 'Get result URL (GET)' },
  { key: 'fileUrl', label: 'File URL (GET, nhị phân, dùng {caseDocumentVersionId})' },
  { key: 'authHeader', label: 'Authorization (tùy chọn)', secret: true }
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
              type={f.secret ? 'password' : 'text'}
              autoComplete="off"
              placeholder={f.secret ? 'Bearer ...' : undefined}
              className="input mono"
              value={config[f.key]}
              onChange={(e) => onChange({ [f.key]: e.target.value })}
            />
          </div>
        ))}
        <p className="hint">
          {'{{$guid}}'} ở correlationId tự sinh GUID mới mỗi lần trigger. Get result URL dùng{' '}
          {'{workflowRunId}'} làm chỗ điền mã run. File URL dùng {'{caseDocumentVersionId}'} làm chỗ điền id tài liệu.
        </p>
      </div>

      <div className="field">
        <span className="label">Body (JSON)</span>
        <pre className="code">{body}</pre>
      </div>
    </div>
  );
}
