// Toàn bộ tên bảng/cột nằm ở đây. Nếu schema thật khác, chỉ cần sửa file này.
// Alias (AS "...") phải giữ nguyên vì frontend đọc đúng các tên đó.

export const SQL_GET_RUN = `
  SELECT workflow_id            AS "workflowId",
         workflow_run_id        AS "workflowRunId",
         workflow_revision_no   AS "workflowRevisionNo",
         run_status             AS "runStatus",
         output_json            AS "outputJson",
         error_json             AS "errorJson"
  FROM workflow_runs
  WHERE workflow_run_id = $1`;

export const SQL_GET_DOCUMENT_FILE = `
  SELECT blob_name     AS "blobName",
         file_name     AS "fileName",
         content_type  AS "contentType"
  FROM case_document_versions
  WHERE case_document_version_id = $1`;
