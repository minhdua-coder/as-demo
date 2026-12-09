// Chuyển response của API thành danh sách tệp để hiển thị.

const LABELS = {
  fullName: 'Họ và tên',
  gender: 'Giới tính',
  ethnicity: 'Dân tộc',
  nationality: 'Quốc tịch',
  dateOfBirth: 'Ngày sinh',
  dateOfBirthInWords: 'Ngày sinh bằng chữ',
  placeOfBirth: 'Nơi sinh',
  hometown: 'Quê quán',
  residence: 'Nơi cư trú',
  personalIdNumber: 'Số định danh',
  idNumber: 'Số giấy tờ',
  idDocumentType: 'Loại giấy tờ',
  idIssueDate: 'Ngày cấp giấy tờ',
  idIssuingAuthority: 'Nơi cấp giấy tờ',
  registrationDate: 'Ngày đăng ký',
  registrationAuthority: 'Cơ quan đăng ký',
  registerBook: 'Quyển số',
  certificateNumber: 'Số giấy chứng nhận',
  relationship: 'Quan hệ',
  copyType: 'Loại bản sao',
  dateOfIssue: 'Ngày cấp',
  dateOfExpiry: 'Ngày hết hạn',
  placeOfOrigin: 'Quê quán',
  placeOfResidence: 'Nơi thường trú',
  sidesDetected: 'Mặt thẻ phát hiện'
};

const GROUP_TITLES = {
  general: 'Thông tin chung',
  child: 'Người được khai sinh',
  father: 'Cha',
  mother: 'Mẹ',
  declarant: 'Người khai'
};

const SIDE_NAMES = { front: 'Mặt trước', back: 'Mặt sau' };

export const STATUS = {
  Pass: { label: 'Đạt', tone: 'success' },
  InsufficientData: { label: 'Thiếu dữ liệu', tone: 'warning' },
  NeedsReview: { label: 'Cần xem lại', tone: 'warning' }
};

export function statusInfo(status) {
  return STATUS[status] ?? { label: status || 'Không rõ', tone: 'warning' };
}

const isLeaf = (v) => v && typeof v === 'object' && !Array.isArray(v) && 'value' in v;
const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
const SKIP = new Set(['quality', 'warnings']);

function leafRow(key, leaf) {
  return {
    key,
    label: LABELS[key] ?? key,
    value: leaf.value,
    confidence: typeof leaf.confidence === 'number' ? leaf.confidence : null
  };
}

function arrayRow(key, arr) {
  const order = (x) => (x === 'front' ? 0 : x === 'back' ? 1 : 2);
  const text = arr
    .slice()
    .sort((a, b) => order(a) - order(b))
    .map((x) => SIDE_NAMES[x] ?? String(x))
    .join(', ');
  return { key, label: LABELS[key] ?? key, value: text || null, confidence: null };
}

// Gom extraction thành các nhóm {title, rows}. Trường nằm ngay ở gốc vào nhóm "Thông tin chung",
// mỗi object con (child, father, mother...) thành một nhóm riêng.
export function toGroups(extraction) {
  if (!isPlainObject(extraction)) return [];
  const general = [];
  const nested = [];
  for (const [key, val] of Object.entries(extraction)) {
    if (SKIP.has(key)) continue;
    if (isLeaf(val)) general.push(leafRow(key, val));
    else if (Array.isArray(val) && val.every((x) => typeof x === 'string')) general.push(arrayRow(key, val));
    else if (isPlainObject(val)) {
      const rows = Object.entries(val)
        .filter(([, v]) => isLeaf(v))
        .map(([k, v]) => leafRow(k, v));
      if (rows.length) nested.push({ title: GROUP_TITLES[key] ?? key, rows });
    }
  }
  // Nhóm theo người (child, father, mother...) lên trước, thông tin chung xuống cuối.
  const groups = nested.slice();
  if (general.length) groups.push({ title: GROUP_TITLES.general, rows: general });
  return groups;
}

export function qualityOf(extraction) {
  const q = extraction?.quality;
  const warnings = Array.isArray(extraction?.warnings)
    ? extraction.warnings.map((w) => (typeof w === 'string' ? w : w?.code || w?.message || JSON.stringify(w)))
    : [];
  return { score: q?.score ?? null, reason: q?.reason ?? '', warnings };
}

export function normalizeResponse(json) {
  const r = json?.data?.result ?? json?.data ?? json;
  const list = Array.isArray(r) ? r : Array.isArray(r?.files) ? r.files : [r];
  return list.map((item, i) => {
    const evaluation = item?.evaluation ?? {};
    const extraction = item?.extraction ?? {};
    // Thông tin tệp có thể nằm ngay trên item hoặc trong item.file.
    const f = item?.file ?? {};
    return {
      id: `${i}-${evaluation.formId ?? ''}`,
      name: item?.fileName ?? f.fileName ?? item?.name ?? `Tệp ${i + 1}`,
      formId: evaluation.formId ?? '',
      pages: item?.pages ?? f.pages ?? null,
      url: item?.url ?? f.url ?? null,
      // Mỗi tài liệu có caseDocumentVersionId, backend trả tệp tương ứng theo id này.
      caseDocumentVersionId: item?.caseDocumentVersionId ?? f.caseDocumentVersionId ?? null,
      fileId: item?.fileId ?? f.fileId ?? null,
      contentType: item?.contentType ?? f.contentType ?? null,
      groups: toGroups(extraction),
      quality: qualityOf(extraction),
      notes: Array.isArray(evaluation.notes) ? evaluation.notes : [],
      checks: Array.isArray(evaluation.checks) ? evaluation.checks : []
    };
  });
}

// Response của "get result" là object run, kết quả nằm trong outputJson (chuỗi JSON hoặc object).
// Nếu không có outputJson thì thử đọc chính response.
export function normalizeRunOutput(json) {
  let out = json?.outputJson;
  if (typeof out === 'string') {
    try {
      out = JSON.parse(out);
    } catch {
      out = null;
    }
  }
  if (!out && json?.data) out = json;
  if (!out) {
    const err = new Error('Workflow chưa có kết quả (outputJson trống)');
    err.detail = JSON.stringify(json ?? null);
    throw err;
  }
  return normalizeResponse(out);
}

export function attentionCount(file) {
  return file.checks.filter((c) => c.status !== 'Pass').length;
}
