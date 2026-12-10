import { Router } from 'express';
import { pipeline } from 'node:stream/promises';
import { pool } from '../db.js';
import { downloadBlob } from '../blob.js';
import { SQL_GET_DOCUMENT_FILE } from '../schema.js';

export const documents = Router();

// API 2: lấy tệp (ảnh/PDF) của một phiên bản tài liệu.
// DB cho biết tên blob, nội dung được stream từ Azure Blob Storage.
documents.get('/api/underwriting/case-document-versions/:caseDocumentVersionId/file', async (req, res, next) => {
  try {
    const { rows } = await pool.query(SQL_GET_DOCUMENT_FILE, [req.params.caseDocumentVersionId]);
    const row = rows[0];
    if (!row?.blobName) {
      return res.status(404).json({ message: 'Không tìm thấy tệp' });
    }

    let blob;
    try {
      blob = await downloadBlob(row.blobName);
    } catch (e) {
      if (e.statusCode === 404) return res.status(404).json({ message: 'Không tìm thấy tệp trên storage' });
      throw e;
    }

    const fileName = row.fileName ?? row.blobName.split('/').pop();
    res.set({
      'Content-Type': row.contentType || blob.contentType || 'application/octet-stream',
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      'Cache-Control': 'private, max-age=300'
    });
    if (blob.contentLength != null) res.set('Content-Length', String(blob.contentLength));
    await pipeline(blob.readableStreamBody, res);
  } catch (e) {
    // Đã gửi header thì không đổi được status nữa, chỉ ngắt kết nối.
    if (res.headersSent) {
      console.error(e);
      return res.destroy(e);
    }
    next(e);
  }
});
