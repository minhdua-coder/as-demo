import {
  mockError,
  mockGetResult,
  mockTriggerFailed,
  mockTriggerSuccess
} from '../data/mockResponses.js';
import { normalizeRunOutput } from '../lib/normalize.js';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

// runStatus được coi là thành công. Chỉnh ở đây nếu workflow dùng tên khác.
const SUCCESS_STATUS = /^(succeeded|completed|success)$/i;

const GUID_TOKEN = '{{$guid}}';

// config: { triggerUrl, caseId, policynumber, requestId, correlationId,
//           inputSchemaVersion, initiatedBy, getUrl, mode }
// mode: 'mock-success' | 'mock-failed' | 'mock-error' | 'live'

export function buildTriggerBody(config) {
  return {
    inputs: {
      caseId: config.caseId,
      policynumber: config.policynumber,
      requestId: config.requestId,
      correlationId: config.correlationId
    },
    inputSchemaVersion: config.inputSchemaVersion,
    initiatedBy: config.initiatedBy
  };
}

export function buildGetUrl(config, workflowRunId) {
  return config.getUrl.replace('{workflowRunId}', encodeURIComponent(workflowRunId));
}

function parseMaybeJson(v) {
  if (typeof v !== 'string') return v;
  try {
    return JSON.parse(v);
  } catch {
    return { message: v };
  }
}

export function summarizeRun(raw) {
  const runStatus = raw?.runStatus ?? '';
  const error = raw?.errorJson ? parseMaybeJson(raw.errorJson) : null;
  return {
    raw,
    workflowId: raw?.workflowId ?? '',
    workflowRunId: raw?.workflowRunId ?? '',
    workflowRevisionNo: raw?.workflowRevisionNo ?? null,
    runStatus,
    error,
    ok: SUCCESS_STATUS.test(runStatus) && !error && Boolean(raw?.workflowRunId)
  };
}

async function request(url, init) {
  let res;
  try {
    res = await fetch(url, init);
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
  if (!res.ok) throw new ApiError(res.status, `${res.status} ${res.statusText}`.trim(), text);
  if (json === null) throw new ApiError(res.status, 'Response không phải JSON', text);
  return json;
}

export async function triggerWorkflow(config) {
  if (config.mode === 'mock-success') {
    await delay(600);
    return summarizeRun(mockTriggerSuccess);
  }
  if (config.mode === 'mock-failed') {
    await delay(600);
    return summarizeRun(mockTriggerFailed);
  }
  if (config.mode === 'mock-error') {
    await delay(600);
    throw new ApiError(500, 'Internal Server Error', JSON.stringify(mockError));
  }

  const body = buildTriggerBody({
    ...config,
    correlationId: config.correlationId === GUID_TOKEN ? crypto.randomUUID() : config.correlationId
  });
  const json = await request(config.triggerUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return summarizeRun(json);
}

export async function getResult(config, workflowRunId) {
  if (config.mode !== 'live') {
    await delay(600);
    return normalizeRunOutput(mockGetResult(workflowRunId));
  }
  const json = await request(buildGetUrl(config, workflowRunId), { method: 'GET' });
  return normalizeRunOutput(json);
}
