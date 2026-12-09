# AI Summary Demo

Trang demo hiển thị kết quả `POST /api/underwriting/extract-evaluate`: danh sách tệp ở menu bên trái, mỗi tệp có khung xem tài liệu và kết quả trích xuất + đánh giá.

React 18 + Vite. Giao diện dùng token của AIA Qi Design System (`src/styles/tokens.css`).

## Chạy

```powershell
npm install
npm run dev
```

Mở http://localhost:5173.

## Cách dùng

- Nút biểu tượng thanh trượt ở header mở khung **Cấu hình request**: URL, `caseDocumentVersionId`, `workflowRunId`, `referenceData` và chế độ chạy.
- Chế độ:
  - **Mock: thành công** và **Mock: lỗi** dùng dữ liệu trong `src/data/mockResponses.js`.
  - **Gọi API thật** gửi POST JSON tới URL đã nhập. Thay các biến Bruno `{{…}}` bằng giá trị thật.
- Bấm **Gửi yêu cầu**. Mỗi phần tử trong `data.result` là một tệp ở menu bên trái.

## CORS khi gọi API thật

`vite.config.js` proxy `/api` sang `http://localhost:5000`. Đặt URL là `/api/underwriting/extract-evaluate` để đi qua proxy. Nếu dùng URL tuyệt đối `http://localhost:5000/...`, backend cần bật CORS cho `http://localhost:5173`.

## Hình dạng response được hỗ trợ

```json
{
  "success": true,
  "data": {
    "result": [
      {
        "fileName": "Giấy khai sinh.pdf",
        "pages": 1,
        "url": "(tùy chọn) địa chỉ tệp để hiển thị ở khung Tài liệu",
        "extraction": { "child": { "fullName": { "value": "…", "confidence": 0.97 } }, "quality": {}, "warnings": [] },
        "evaluation": { "formId": "LIF170104", "notes": [], "checks": [] }
      }
    ]
  }
}
```

`data.result` có thể là một object (một tệp) hoặc mảng (nhiều tệp). Logic chuẩn hóa nằm ở `src/lib/normalize.js`, chỉnh ở đó nếu response thật khác.

## Cấu trúc

```
src/
  api/extractEvaluate.js      gọi API hoặc mock
  data/mockResponses.js       dữ liệu mẫu
  lib/normalize.js            response -> danh sách tệp, nhóm trường
  components/                 Header, ConfigPanel, FileMenu, DocumentViewer, ResultPane
  styles/tokens.css           token design system
  styles/app.css              kiểu giao diện
```
