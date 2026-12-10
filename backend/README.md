# Backend

Express + `pg` + `@azure/storage-blob`. Dữ liệu run đọc từ PostgreSQL `aiagent_dev`, tệp tài liệu đọc từ Azure Blob Storage (container `ai-underwritting`). Hai API:

| API | Mô tả |
| --- | --- |
| `GET /workflow-runs/{workflowRunId}` | Trả object run `{ workflowId, workflowRunId, workflowRevisionNo, runStatus, outputJson, errorJson }`. Kết quả nằm trong `outputJson`. |
| `GET /api/underwriting/case-document-versions/{caseDocumentVersionId}/file` | Tra `blob_name` trong DB, rồi stream tệp (PDF/ảnh) từ Azure Blob. `Content-Type` lấy từ DB, thiếu thì lấy từ blob. |

Mã lỗi: `400` id sai định dạng, `404` không có bản ghi hoặc không có blob, `500` lỗi máy chủ. Có thêm `GET /health` để kiểm tra kết nối DB.

## Chạy

```bash
cd backend
npm install
cp .env.example .env     # điền DATABASE_URL và AZURE_STORAGE_CONNECTION_STRING thật
npm run dev              # http://localhost:5000
```

`DATABASE_URL` dạng `postgresql://USER:PASSWORD@HOST:5432/aiagent_dev` (thêm `?sslmode=require` nếu server yêu cầu SSL). `AZURE_STORAGE_CONNECTION_STRING` lấy ở Azure Portal, mục Access keys của storage account. Container mặc định `ai-underwritting`, đổi bằng `AZURE_STORAGE_CONTAINER`. File `.env` đã được git ignore, không commit connection string.

Chạy song song `npm run dev` ở thư mục gốc (frontend); Vite proxy `/workflow-runs` và `/api` sang cổng 5000.

## Schema giả định

Tôi chưa có schema thật của `aiagent_dev`, nên backend đọc 2 bảng giả định trong `sql/schema.sql`: `workflow_runs` và `case_document_versions` (cột `blob_name` là đường dẫn blob trong container). Nếu tên bảng/cột khác, chỉ cần sửa 2 câu SQL trong `src/schema.js`, giữ nguyên các alias `AS "..."`.

## Chưa có

- Xác thực: header `Authorization` từ frontend hiện chưa được kiểm tra. Đừng mở API này ra ngoài mạng nội bộ khi chưa thêm xác thực.
