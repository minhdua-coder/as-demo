import { useId } from 'react';
import { statusInfo } from '../lib/normalize.js';
import { CheckIcon, WarnIcon } from './Icons.jsx';

function Value({ value }) {
  if (value === null || value === undefined || value === '') return <span className="muted">—</span>;
  return <>{String(value)}</>;
}

function Extraction({ file }) {
  const { quality, groups } = file;
  return (
    <div className="stack-6" role="tabpanel">
      {(quality.score || quality.reason || quality.warnings.length > 0) && (
        <div className="summary-box">
          <div className="summary-line">
            {quality.score && <strong>Chất lượng tài liệu: {quality.score}</strong>}
            <span className="muted">
              · Cảnh báo: {quality.warnings.length ? quality.warnings.join(', ') : 'Không có'}
            </span>
          </div>
          {quality.reason && <p>{quality.reason}</p>}
        </div>
      )}
      {groups.length === 0 && <p className="muted">Không có dữ liệu trích xuất.</p>}
      {groups.map((g) => (
        <div className="group" key={g.title}>
          <h3>{g.title}</h3>
          <div className="kv">
            {g.rows.map((r) => (
              <div className="kv-row" key={r.key}>
                <span className="kv-label">{r.label}</span>
                <span className="kv-value">
                  <Value value={r.value} />
                  {r.confidence !== null && (
                    <span className="conf"> · {Math.round(r.confidence * 100)}%</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Badge({ status }) {
  const s = statusInfo(status);
  return (
    <span className={`badge ${s.tone}`}>
      {s.tone === 'success' ? <CheckIcon /> : <WarnIcon />}
      {s.label}
    </span>
  );
}

function Evaluation({ file }) {
  return (
    <div className="stack-6" role="tabpanel">
      {file.notes.length > 0 && (
        <div className="group">
          <h3>Ghi chú</h3>
          {file.notes.map((n, i) => (
            <p className="note" key={i}>
              {n}
            </p>
          ))}
        </div>
      )}
      <div className="group">
        <h3>Kiểm tra</h3>
        {file.checks.length === 0 && <p className="muted">Không có mục kiểm tra.</p>}
        {file.checks.map((c, i) => (
          <div className="check" key={`${c.checkId}-${i}`}>
            <div className="check-head">
              <span className="mono">{c.checkId}</span>
              <Badge status={c.status} />
            </div>
            <p>{c.summary}</p>
            {Array.isArray(c.findings) &&
              c.findings.map((f, j) => (
                <p className="caption" key={j}>
                  {f.label ? `${f.label}: ` : ''}
                  {f.text}
                </p>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ResultPane({ file, tab, onTab }) {
  const uid = useId();
  const tabs = [
    { id: 'extraction', label: 'Trích xuất' },
    { id: 'evaluation', label: 'Đánh giá' }
  ];
  return (
    <section className="result" aria-label="Kết quả">
      <div className="tabs" role="tablist" aria-label="Phần kết quả">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`${uid}-${t.id}`}
            type="button"
            role="tab"
            className={`tab${tab === t.id ? ' is-active' : ''}`}
            aria-selected={tab === t.id}
            onClick={() => onTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'extraction' ? <Extraction file={file} /> : <Evaluation file={file} />}
    </section>
  );
}
