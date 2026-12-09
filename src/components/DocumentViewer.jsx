const LINE_WIDTHS = ['100%', '92%', '97%', '80%', '100%', '88%', '95%', '60%', '100%', '90%', '78%', '45%'];

// Khung xem tệp. Có `file.url` thì nhúng tệp, không thì hiện trang giấy giả.
export default function DocumentViewer({ file }) {
  return (
    <section className="doc" aria-label="Tài liệu">
      <h3>Tài liệu</h3>
      <div className="doc-stage">
        {file.url ? (
          <iframe className="doc-frame" src={file.url} title={file.name} />
        ) : (
          <div className="doc-page" role="img" aria-label={`Trang giấy giả của ${file.name}`}>
            <div className="bar bar-title" />
            <div className="bar bar-sub" />
            {LINE_WIDTHS.map((w, i) => (
              <div className="bar" key={i} style={{ width: w }} />
            ))}
          </div>
        )}
      </div>
      <p className="hint">
        {file.url ? file.name : 'Khung xem tệp. Tệp tải lên sẽ hiển thị ở đây.'}
      </p>
    </section>
  );
}
