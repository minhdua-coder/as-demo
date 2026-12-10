import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { pool } from './db.js';
import { workflowRuns } from './routes/workflowRuns.js';
import { documents } from './routes/documents.js';

const app = express();
app.use(cors({ origin: config.corsOrigins }));

app.get('/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

app.use(workflowRuns);
app.use(documents);

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  // 22P02: id không đúng định dạng uuid -> lỗi của client, không phải lỗi server.
  if (err.code === '22P02') return res.status(400).json({ message: 'Id không hợp lệ' });
  console.error(err);
  res.status(500).json({ message: 'Lỗi máy chủ' });
});

app.listen(config.port, () => console.log(`Backend chạy tại http://localhost:${config.port}`));
