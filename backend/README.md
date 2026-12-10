# Backend

Express + `pg`, đọc PostgreSQL database `aiagent_dev`. Hai API:

| API | Mô tả |
| --- | --- |
| `GET /workflow-runs/{workflowRunId}` | Trả object run `{ workflowId, workflowRunId, workflowRevisionNo, runStatus, outputJson, errorJson }`. Kết quả nằm trong `outputJson`. |
| `GET /api/underwriting/case-document-versions/{caseDocumentVersionId}/file` | Trả nhị phân tệp (PDF/ảnh) với `Content-Type` tương ứng. |

Mã lỗi: `400` id sai định dạng, `404` không tìm thấy, `500` lỗi máy chủ. Có thêm `GET /health` để kiểm tra kết nối DB.

## Chạy

```bash
cd backend
npm install
cp .env.example .env     # điền DATABASE_URL thật
npm run dev              # http://localhost:5000
```

`DATABASE_URL` dạng `postgresql://USER:PASSWORD@HOST:5432/aiagent_dev` (thêm `?sslmode=require` nếu server yêu cầu SSL). File `.env` đã được git ignore, không commit connection string.

Chạy song song `npm run dev` ở thư mục gốc (frontend); Vite proxy `/workflow-runs` và `/api` sang cổng 5000.

## Schema giả định

Tôi chưa có schema thật của `aiagent_dev`, nên backend đọc 2 bảng giả định trong `sql/schema.sql`: `workflow_runs` và `case_document_versions` (nội dung tệp là cột `bytea`). Nếu tên bảng/cột khác, chỉ cần sửa 2 câu SQL trong `src/schema.js`, giữ nguyên các alias `AS "..."`.

## Chưa có

- Xác thực: header `Authorization` từ frontend hiện chưa được kiểm tra. Đừng mở API này ra ngoài mạng nội bộ khi chưa thêm xác thực.
