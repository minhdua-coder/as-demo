import { useEffect, useRef, useState } from 'react';

const LINE_WIDTHS = ['100%', '92%', '97%', '80%', '100%', '88%', '95%', '60%', '100%', '90%', '78%', '45%'];

function kindOf(type, name) {
  if (type && type.startsWith('image/')) return 'image';
  if (type === 'application/pdf' || /\.pdf$/i.test(name || '')) return 'pdf';
  return 'other';
}

// Backend riêng tư trả tệp nhị phân và có thể chỉ gửi `application/octet-stream`.
// Ưu tiên Content-Type của response, sau đó nhận dạng theo vài byte đầu, cuối cùng dùng contentType trong kết quả.
async function detectType(blob, headerType, hintType) {
  const clean = (headerType || blob.type || '').split(';')[0].trim().toLowerCase();
  if (clean && clean !== 'application/octet-stream') return clean;
  const b = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  const is = (...sig) => sig.every((v, i) => b[i] === v);
  if (is(0x25, 0x50, 0x44, 0x46)) return 'application/pdf'; // %PDF
  if (is(0x89, 0x50, 0x4e, 0x47)) return 'image/png';
  if (is(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (is(0x47, 0x49, 0x46, 0x38)) return 'image/gif';
  return hintType || '';
}

function Placeholder({ file }) {
  return (
    <div className="doc-page" role="img" aria-label={`Trang giấy giả của ${file.name}`}>
      <div className="bar bar-title" />
      <div className="bar bar-sub" />
      {LINE_WIDTHS.map((w, i) => (
        <div className="bar" key={i} style={{ width: w }} />
      ))}
    </div>
  );
}

// Khung xem tệp để đối chiếu với kết quả.
// Nguồn tệp theo thứ tự ưu tiên:
//   1. tệp người dùng mở từ máy (`local`)
//   2. `src`: địa chỉ tệp (url trong response hoặc File URL ghép từ fileId), tải về dạng blob
//   3. không có gì: trang giấy giả
export default function DocumentViewer({ file, src, authHeader, local, onPick, onClear }) {
  const [remote, setRemote] = useState({ status: 'idle', url: null, type: '', message: '' });
  const inputRef = useRef(null);

  useEffect(() => {
    if (local || !src) {
      setRemote({ status: 'idle', url: null, type: '', message: '' });
      return undefined;
    }
    const ctrl = new AbortController();
    let objectUrl = null;
    setRemote({ status: 'loading', url: null, type: '', message: '' });
    fetch(src, {
      signal: ctrl.signal,
      headers: authHeader ? { Authorization: authHeader } : undefined
    })
      .then(async (res) => {
        if (!res.ok) {
          const hint = res.status === 401 || res.status === 403 ? ', cần Authorization' : '';
          throw new Error(`${res.status} ${res.statusText}`.trim() + hint);
        }
        const raw = await res.blob();
        const type = await detectType(raw, res.headers.get('Content-Type'), file.contentType);
        // Gán lại đúng kiểu để trình duyệt hiển thị được PDF/ảnh trong blob.
        objectUrl = URL.createObjectURL(type ? new Blob([raw], { type }) : raw);
        setRemote({ status: 'ready', url: objectUrl, type, message: '' });
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setRemote({ status: 'error', url: null, type: '', message: e.message });
        }
      });
    return () => {
      ctrl.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, authHeader, local, file.contentType]);

  const shown = local
    ? { status: 'ready', url: local.url, type: local.type }
    : remote;
  const kind = kindOf(shown.type, local ? local.name : file.name);

  let body;
  if (shown.status === 'loading') {
    body = (
      <div className="doc-note" role="status">
        Đang tải tệp…
      </div>
    );
  } else if (shown.status === 'ready' && kind === 'image') {
    body = <img className="doc-img" src={shown.url} alt={`Tài liệu ${file.name}`} />;
  } else if (shown.status === 'ready' && kind === 'pdf') {
    body = <iframe className="doc-frame" src={shown.url} title={file.name} />;
  } else if (shown.status === 'ready') {
    body = (
      <div className="doc-note">
        <a href={shown.url} download={file.name}>
          Tải tệp {file.name}
        </a>
        <span className="muted">Định dạng này chưa xem trước được.</span>
      </div>
    );
  } else {
    body = <Placeholder file={file} />;
  }

  return (
    <section className="doc" aria-label="Tài liệu">
      <h3>Tài liệu</h3>
      <div className="doc-stage">{body}</div>
      {shown.status === 'error' && (
        <p className="doc-error" role="alert">
          Không tải được tệp ({shown.message}). Kiểm tra File URL và Authorization trong cấu hình, hoặc
          mở tệp từ máy.
        </p>
      )}
      {shown.status === 'idle' && !local && (
        <p className="hint">Response chưa có địa chỉ tệp. Mở tệp từ máy để đối chiếu.</p>
      )}
      <div className="doc-tools">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onPick(f);
            e.target.value = '';
          }}
        />
        <button type="button" className="btn-secondary" onClick={() => inputRef.current?.click()}>
          Mở tệp từ máy
        </button>
        {local && (
          <button type="button" className="btn-secondary" onClick={onClear}>
            Bỏ tệp đã mở
          </button>
        )}
      </div>
    </section>
  );
}
