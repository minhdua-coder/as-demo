import { SlidersIcon } from './Icons.jsx';

export default function Header({
  panelOpen,
  onTogglePanel,
  onTrigger,
  onGet,
  canGet,
  triggering,
  getting,
  children
}) {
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
        <button
          type="button"
          className={canGet ? 'btn-secondary' : 'btn-primary'}
          onClick={onTrigger}
          disabled={triggering || getting}
        >
          {triggering ? 'Đang trigger…' : 'Trigger workflow'}
        </button>
        {canGet && (
          <button type="button" className="btn-primary" onClick={onGet} disabled={triggering || getting}>
            {getting ? 'Đang lấy…' : 'Get result'}
          </button>
        )}
      </div>
      {children}
    </header>
  );
}
