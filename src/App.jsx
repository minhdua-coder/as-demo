import { useState } from 'react';
import Header from './components/Header.jsx';
import ConfigPanel from './components/ConfigPanel.jsx';
import FileMenu from './components/FileMenu.jsx';
import DocumentViewer from './components/DocumentViewer.jsx';
import ResultPane from './components/ResultPane.jsx';
import RunCard from './components/RunCard.jsx';
import { AlertIcon } from './components/Icons.jsx';
import { getResult, triggerWorkflow } from './api/workflow.js';

const DEFAULT_CONFIG = {
  triggerUrl:
    'http://localhost:5100/workflows/01a1ee4c-22c3-7894-89c0-3abf54fadccd/trigger?wait=true',
  caseId: 'CASE-20261020-0001',
  policynumber: 'U927311403',
  requestId: 'REQ-20261020-0001',
  correlationId: '{{$guid}}',
  inputSchemaVersion: '1.0',
  initiatedBy: 'bruno-api-user',
  // Chưa implement phía backend, đây là địa chỉ giả định. Sửa lại khi có API thật.
  getUrl: 'http://localhost:5100/workflow-runs/{workflowRunId}',
  mode: 'mock-success'
};

const toError = (e, hint) => ({ title: `Lỗi: ${e.message}`, detail: e.detail ?? '', hint });

function ErrorAlert({ error }) {
  return (
    <section className="alert" role="alert">
      <div className="alert-head">
        <AlertIcon />
        <strong>{error.title}</strong>
      </div>
      <p>{error.hint}</p>
      {error.detail && <pre className="code plain">{error.detail}</pre>}
    </section>
  );
}

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [panelOpen, setPanelOpen] = useState(false);
  const [trigger, setTrigger] = useState({ phase: 'idle', run: null, error: null });
  const [result, setResult] = useState({ phase: 'idle', files: [], error: null });
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState('extraction');

  const patchConfig = (patch) => setConfig((c) => ({ ...c, ...patch }));

  async function onTrigger() {
    setPanelOpen(false);
    setResult({ phase: 'idle', files: [], error: null });
    setTrigger({ phase: 'loading', run: null, error: null });
    try {
      const run = await triggerWorkflow(config);
      setTrigger({ phase: 'done', run, error: null });
    } catch (e) {
      setTrigger({
        phase: 'error',
        run: null,
        error: toError(e, 'Không thể trigger workflow. Kiểm tra URL và giá trị đầu vào rồi thử lại.')
      });
    }
  }

  async function onGet() {
    setPanelOpen(false);
    setResult({ phase: 'loading', files: [], error: null });
    try {
      const files = await getResult(config, trigger.run.workflowRunId);
      setSelected(0);
      setTab('extraction');
      setResult({ phase: 'done', files, error: null });
    } catch (e) {
      setResult({
        phase: 'error',
        files: [],
        error: toError(e, 'Không lấy được kết quả. Kiểm tra workflowRunId và Get result URL rồi thử lại.')
      });
    }
  }

  // Nút Get result chỉ hiện khi trigger đã chạy xong thành công và có workflowRunId.
  const canGet = trigger.phase === 'done' && trigger.run?.ok === true;
  const file = result.files[selected];

  return (
    <div className="app">
      <Header
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen((v) => !v)}
        onTrigger={onTrigger}
        onGet={onGet}
        canGet={canGet}
        triggering={trigger.phase === 'loading'}
        getting={result.phase === 'loading'}
      >
        {panelOpen && (
          <ConfigPanel config={config} onChange={patchConfig} onClose={() => setPanelOpen(false)} />
        )}
      </Header>

      <main className="main">
        {trigger.phase === 'idle' && (
          <div className="empty">
            <h2>Chưa có kết quả</h2>
            <p>
              Mở cấu hình request nếu cần chỉnh giá trị, bấm Trigger workflow để chạy. Khi workflow
              chạy xong thành công, nút Get result sẽ xuất hiện để lấy kết quả.
            </p>
          </div>
        )}

        {trigger.phase === 'loading' && (
          <div className="empty" role="status">
            Đang trigger workflow…
          </div>
        )}

        {trigger.phase === 'error' && <ErrorAlert error={trigger.error} />}

        {trigger.phase === 'done' && <RunCard run={trigger.run} />}

        {result.phase === 'loading' && (
          <div className="empty" role="status">
            Đang lấy kết quả…
          </div>
        )}

        {result.phase === 'error' && <ErrorAlert error={result.error} />}

        {result.phase === 'done' && file && (
          <div className="layout">
            <FileMenu
              files={result.files}
              selected={selected}
              onSelect={setSelected}
              note={config.mode === 'live' ? null : 'Dữ liệu mẫu'}
            />
            <div className="content">
              <div className="file-head">
                <h2>{file.name}</h2>
                <div className="file-meta">
                  {file.formId && (
                    <>
                      <span className="muted">Form ID</span>
                      <span className="chip mono">{file.formId}</span>
                    </>
                  )}
                  {file.pages && <span className="muted">· {file.pages} trang</span>}
                </div>
              </div>
              <div className="split">
                <DocumentViewer file={file} />
                <ResultPane file={file} tab={tab} onTab={setTab} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
