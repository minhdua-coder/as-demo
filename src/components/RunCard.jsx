import { AlertIcon, CheckIcon } from './Icons.jsx';

export default function RunCard({ run }) {
  return (
    <section className="run-card" aria-label="Kết quả trigger workflow">
      <div className="run-head">
        <h2>Workflow run</h2>
        <span className={`badge ${run.ok ? 'success' : 'error'}`}>
          {run.ok ? <CheckIcon /> : <AlertIcon size={16} />}
          {run.runStatus || 'Không rõ trạng thái'}
        </span>
      </div>

      <div className="kv">
        <div className="kv-row">
          <span className="kv-label">workflowRunId</span>
          <span className="kv-value mono">{run.workflowRunId || '—'}</span>
        </div>
        <div className="kv-row">
          <span className="kv-label">workflowId</span>
          <span className="kv-value mono">{run.workflowId || '—'}</span>
        </div>
        {run.workflowRevisionNo !== null && (
          <div className="kv-row">
            <span className="kv-label">Revision</span>
            <span className="kv-value">{run.workflowRevisionNo}</span>
          </div>
        )}
      </div>

      {run.error && (
        <div className="run-error" role="alert">
          <div className="alert-head">
            <AlertIcon />
            <strong>{run.error.code || 'Workflow lỗi'}</strong>
          </div>
          {run.error.message && <p>{run.error.message}</p>}
        </div>
      )}

      {run.ok ? (
        <p className="hint">Workflow đã chạy xong. Bấm Get result để lấy kết quả.</p>
      ) : (
        <p className="hint">Workflow chưa thành công nên chưa thể lấy kết quả.</p>
      )}
    </section>
  );
}
