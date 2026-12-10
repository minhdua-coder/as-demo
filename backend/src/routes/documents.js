import { Router } from 'express';
import { pool } from '../db.js';
import { SQL_GET_DOCUMENT_FILE } from '../schema.js';

export const documents = Router();

// Nhận dạng loại tệp theo vài byte đầu khi DB không lưu content type.
function sniffContentType(buf) {
  if (buf.length >= 4 && buf.toString('latin1', 0, 4) === '%PDF') return 'application/pdf';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return 'image/png';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 4 && buf.toString('latin1', 0, 4) === 'GIF8') return 'image/gif';
  return 'application/octet-stream';
}

// API 2: lấy tệp (ảnh/PDF) của một phiên bản tài liệu, trả nhị phân.
documents.get('/api/underwriting/case-document-versions/:caseDocumentVersionId/file', async (req, res, next) => {
  try {
    const { rows } = await pool.query(SQL_GET_DOCUMENT_FILE, [req.params.caseDocumentVersionId]);
    const row = rows[0];
    if (!row || !row.content) {
      return res.status(404).json({ message: 'Không tìm thấy tệp' });
    }
    const type =
      row.contentType && row.contentType !== 'application/octet-stream'
        ? row.contentType
        : sniffContentType(row.content);
    res.set({
      'Content-Type': type,
      'Content-Length': row.content.length,
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(row.fileName ?? 'file')}`,
      'Cache-Control': 'private, max-age=300'
    });
    res.end(row.content);
  } catch (e) {
    next(e);
  }
});
