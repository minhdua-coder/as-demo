import { attentionCount } from '../lib/normalize.js';

export default function FileMenu({ files, selected, onSelect, note }) {
  return (
    <nav className="file-menu" aria-label="Danh sách tệp">
      <div className="file-menu-head">
        <h2>Tệp ({files.length})</h2>
        {note && <span className="caption">{note}</span>}
      </div>
      {files.map((f, i) => {
        const n = attentionCount(f);
        const on = i === selected;
        return (
          <button
            key={f.id}
            type="button"
            className={`menu-item${on ? ' is-selected' : ''}`}
            aria-current={on ? 'true' : undefined}
            onClick={() => onSelect(i)}
          >
            <span className="menu-name">{f.name}</span>
            {f.formId && <span className="menu-sub">{f.formId}</span>}
            <span className={`menu-attn ${n > 0 ? 'warn' : 'ok'}`}>
              {n > 0 ? `${n} mục cần chú ý` : 'Tất cả đạt'}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
