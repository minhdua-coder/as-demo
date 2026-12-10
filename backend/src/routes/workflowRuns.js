import { Router } from 'express';
import { pool } from '../db.js';
import { SQL_GET_RUN } from '../schema.js';

export const workflowRuns = Router();

// API 1: lấy dữ liệu kết quả của một lần chạy workflow.
// Trả object run; kết quả trích xuất/đánh giá nằm trong outputJson.
workflowRuns.get('/workflow-runs/:workflowRunId', async (req, res, next) => {
  try {
    const { rows } = await pool.query(SQL_GET_RUN, [req.params.workflowRunId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy workflow run' });
    }
    res.json(rows[0]);
  } catch (e) {
    next(e);
  }
});
