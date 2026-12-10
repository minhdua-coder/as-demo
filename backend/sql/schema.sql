-- Schema GIẢ ĐỊNH mà backend đang đọc. Nếu bảng/cột thật trong aiagent_dev khác,
-- sửa các câu SQL ở backend/src/schema.js thay vì sửa route.

CREATE TABLE IF NOT EXISTS workflow_runs (
  workflow_run_id      uuid PRIMARY KEY,
  workflow_id          uuid        NOT NULL,
  workflow_revision_no integer,
  run_status           text        NOT NULL,   -- Succeeded | Completed | Success | Failed | ...
  output_json          jsonb,                  -- { "success": true, "data": { "result": [...] } }
  error_json           jsonb
);

CREATE TABLE IF NOT EXISTS case_document_versions (
  case_document_version_id uuid PRIMARY KEY,
  blob_name                text      NOT NULL, -- đường dẫn blob trong container Azure, vd "case-123/abc.pdf"
  file_name                text,
  content_type             text                -- application/pdf, image/png, ... (trống thì lấy từ blob)
);
