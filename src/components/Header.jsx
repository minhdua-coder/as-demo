import { SlidersIcon } from './Icons.jsx';

export default function Header({ panelOpen, onTogglePanel, onSend, loading, children }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <h1>AI Summary Demo</h1>
      </div>
      <div className="header-actions">
        <button
          type="button"
          className={`icon-btn${panelOpen ? ' is-active' : ''}`}
          aria-label="Cấu hình request"
          aria-expanded={panelOpen}
          aria-haspopup="dialog"
          onClick={onTogglePanel}
        >
          <SlidersIcon />
        </button>
        <button type="button" className="btn-primary" onClick={onSend} disabled={loading}>
          {loading ? 'Đang gửi…' : 'Gửi yêu cầu'}
        </button>
      </div>
      {children}
    </header>
  );
}
