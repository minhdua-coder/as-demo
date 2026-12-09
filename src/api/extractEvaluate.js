import { mockError, mockSuccess } from '../data/mockResponses.js';
import { normalizeResponse } from '../lib/normalize.js';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

// config: { url, caseDocumentVersionId, workflowRunId, referenceData, mode }
// mode: 'mock-success' | 'mock-error' | 'live'
export async function extractEvaluate(config) {
  if (config.mode === 'mock-success') {
    await delay(600);
    return normalizeResponse(mockSuccess);
  }
  if (config.mode === 'mock-error') {
    await delay(600);
    throw new ApiError(500, 'Internal Server Error', JSON.stringify(mockError));
  }

  const { caseDocumentVersionId, workflowRunId, referenceData } = config;
  let res;
  try {
    res = await fetch(config.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caseDocumentVersionId, workflowRunId, referenceData })
    });
  } catch (e) {
    throw new ApiError(0, 'Không kết nối được tới API', String(e?.message ?? e));
  }

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* body không phải JSON */
  }
  if (!res.ok) {
    throw new ApiError(res.status, `${res.status} ${res.statusText}`.trim(), text);
  }
  if (!json || json.success === false) {
    throw new ApiError(res.status, json?.message || 'API trả về lỗi', text);
  }
  return normalizeResponse(json);
}
