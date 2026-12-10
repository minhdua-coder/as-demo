# AI Summary Demo

Trang demo chạy workflow rồi hiển thị kết quả theo từng tệp: menu tệp bên trái, mỗi tệp có khung xem tài liệu và kết quả trích xuất + đánh giá.

React 18 + Vite. Giao diện dùng token của AIA Qi Design System (`src/styles/tokens.css`).

## Chạy

Trên Windows, chạy 2 file `.bat` (mỗi file một cửa sổ): `backend\run-backend.bat` (cài dependency và chạy backend, cổng 5000; lần đầu sẽ tạo `backend\.env` để bạn điền connection string) và `run-frontend.bat` ở thư mục gốc (cài dependency và chạy frontend). Hoặc chạy tay:

```powershell
npm install
npm run dev
```

Mở http://localhost:5173.

## Luồng sử dụng

1. **Trigger workflow**: `POST {triggerUrl}` với body

   ```json
   {
     "inputs": { "caseId": "...", "policynumber": "...", "requestId": "...", "correlationId": "..." },
     "inputSchemaVersion": "1.0",
     "initiatedBy": "bruno-api-user"
   }
   ```

   Response là object run (`workflowRunId`, `runStatus`, `outputJson`, `errorJson`, ...). Trang hiện thẻ **Workflow run** với trạng thái.
2. **Get result**: nút này chỉ hiện khi trigger chạy xong **thành công** (`runStatus` là `Succeeded`, `Completed` hoặc `Success`, `errorJson` trống, có `workflowRunId`). Nó gọi `GET {getUrl}` với `{workflowRunId}` được thay bằng mã run vừa nhận, rồi đọc kết quả trong `outputJson`.
3. Kết quả hiện ở menu tệp, khung tài liệu và hai tab Trích xuất, Đánh giá.

Nút biểu tượng thanh trượt ở header mở khung **Cấu hình request** (URL, các giá trị đầu vào, Authorization). `{{$guid}}` ở `correlationId` tự sinh GUID mới mỗi lần trigger.

## Backend (get result + get tệp)

Thư mục `backend/` (Express + PostgreSQL `aiagent_dev`) phục vụ 2 API: `GET /workflow-runs/{workflowRunId}` và `GET /api/underwriting/case-document-versions/{id}/file`. Xem `backend/README.md` để cài đặt và cấu hình connection string. Nếu workflow dùng giá trị `runStatus` thành công khác, sửa `SUCCESS_STATUS` trong `src/api/workflow.js`.

## CORS khi gọi API thật

`vite.config.js` proxy `/workflows` sang `http://localhost:5100` (trigger), `/workflow-runs` và `/api` sang `http://localhost:5000` (backend/). Dùng URL tương đối như `/workflows/<id>/trigger?wait=true` để đi qua proxy, hoặc bật CORS ở backend nếu dùng URL tuyệt đối.

## Hình dạng kết quả trong `outputJson`

```json
{
  "success": true,
  "data": {
    "result": [
      {
        "fileName": "Giấy khai sinh.pdf",
        "pages": 1,
        "caseDocumentVersionId": "0198b3c2-7f10-7a4e-9c11-00000000a001",
        "extraction": { "child": { "fullName": { "value": "…", "confidence": 0.97 } }, "quality": {}, "warnings": [] },
        "evaluation": { "formId": "LIF170104", "notes": [], "checks": [] }
      }
    ]
  }
}
```

`outputJson` có thể là chuỗi JSON hoặc object. `data.result` có thể là một object (một tệp) hoặc mảng (nhiều tệp).

## Khung Tài liệu: tệp được tải thế nào

Tài liệu không public, backend chỉ trả **nhị phân**. Mỗi tài liệu trong kết quả mang `caseDocumentVersionId`, không cần link công khai:

```json
{ "fileName": "Giấy khai sinh.pdf", "caseDocumentVersionId": "0198b3c2-...", "extraction": {}, "evaluation": {} }
```

Backend (`backend/`) có API đọc tệp theo id này, trả nội dung nhị phân (PDF hoặc ảnh), ví dụ:

```
GET /api/underwriting/case-document-versions/{caseDocumentVersionId}/file
Authorization: Bearer ...
200 OK, Content-Type: application/pdf (hoặc image/*, octet-stream cũng được)
```

Trang gọi API này bằng `fetch`, nhận về blob rồi hiển thị.

Thứ tự nguồn tệp:

1. **Tệp mở từ máy**: nút "Mở tệp từ máy" dưới khung, không cần API. Chỉ nằm trong trình duyệt, mất khi trigger lại.
2. **`caseDocumentVersionId`** (cách chính): trang ghép vào ô `File URL`, dùng `{caseDocumentVersionId}` làm chỗ điền id. Mặc định là địa chỉ đề xuất ở trên.
3. **`url`** (tùy chọn): chỉ dùng khi item không có id.
4. Không có gì: hiện trang giấy giả.

Xác thực: ô **Authorization** trong khung cấu hình (ví dụ `Bearer eyJ...`) được gửi kèm mọi request tới backend: trigger, get result và tải tệp. Giá trị chỉ nằm trong bộ nhớ của trang, không lưu vào localStorage. Nếu backend dùng cookie thay vì token thì cần chỉnh thêm (`credentials: 'include'` và cấu hình CORS phía backend).

Hiển thị: nếu backend chỉ gửi `application/octet-stream`, trang nhận dạng PDF, PNG, JPEG, GIF theo vài byte đầu. PDF hiện trong khung nhúng, ảnh dạng `<img>`, định dạng khác hiện link tải.
Không cần API upload tài liệu: tài liệu đã nằm trong hệ thống theo case, trang chỉ cần API đọc tệp.

## Cấu trúc

```
src/
  api/workflow.js             trigger, get result
  lib/normalize.js            output -> danh sách tệp, nhóm trường
  components/                 Header, ConfigPanel, RunCard, FileMenu, DocumentViewer, ResultPane
  styles/tokens.css           token design system
  styles/app.css              kiểu giao diện
```
