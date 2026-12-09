import { useState } from 'react';
import Header from './components/Header.jsx';
import ConfigPanel from './components/ConfigPanel.jsx';
import FileMenu from './components/FileMenu.jsx';
import DocumentViewer from './components/DocumentViewer.jsx';
import ResultPane from './components/ResultPane.jsx';
import { AlertIcon } from './components/Icons.jsx';
import { extractEvaluate } from './api/extractEvaluate.js';

const DEFAULT_CONFIG = {
  url: 'http://localhost:5000/api/underwriting/extract-evaluate',
  caseDocumentVersionId: '{{extractEvaluateCaseDocumentVersionId}}',
  workflowRunId: '{{extractEvaluateWorkflowRunId}}',
  referenceData: '',
  mode: 'mock-success'
};

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [panelOpen, setPanelOpen] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | loading | done | error
  const [files, setFiles] = useState([]);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState('extraction');

  const patchConfig = (patch) => setConfig((c) => ({ ...c, ...patch }));

  async function send() {
    setPanelOpen(false);
    setPhase('loading');
    setError(null);
    try {
      const result = await extractEvaluate(config);
      setFiles(result);
      setSelected(0);
      setTab('extraction');
      setPhase('done');
    } catch (e) {
      setError({ title: `Lỗi: ${e.message}`, detail: e.detail ?? '' });
      setPhase('error');
    }
  }

  const file = files[selected];

  return (
    <div className="app">
      <Header
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen((v) => !v)}
        onSend={send}
        loading={phase === 'loading'}
      >
        {panelOpen && (
          <ConfigPanel config={config} onChange={patchConfig} onClose={() => setPanelOpen(false)} />
        )}
      </Header>

      <main className="main">
        {phase === 'idle' && (
          <div className="empty">
            <h2>Chưa có kết quả</h2>
            <p>
              Mở cấu hình request nếu cần chỉnh giá trị, rồi bấm Gửi yêu cầu để xem kết quả của từng
              tệp.
            </p>
          </div>
        )}

        {phase === 'loading' && (
          <div className="empty" role="status">
            Đang gửi yêu cầu…
          </div>
        )}

        {phase === 'error' && error && (
          <section className="alert" role="alert">
            <div className="alert-head">
              <AlertIcon />
              <strong>{error.title}</strong>
            </div>
            <p>
              Không thể trích xuất và đánh giá tài liệu. Kiểm tra caseDocumentVersionId,
              workflowRunId rồi gửi lại yêu cầu.
            </p>
            {error.detail && <pre className="code plain">{error.detail}</pre>}
          </section>
        )}

        {phase === 'done' && file && (
          <div className="layout">
            <FileMenu
              files={files}
              selected={selected}
              onSelect={setSelected}
              note={config.mode === 'live' ? '200 OK' : '200 OK · dữ liệu mẫu'}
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
