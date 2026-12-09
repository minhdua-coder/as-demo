# AI Summary Demo

Trang demo chạy workflow rồi hiển thị kết quả theo từng tệp: menu tệp bên trái, mỗi tệp có khung xem tài liệu và kết quả trích xuất + đánh giá.

React 18 + Vite. Giao diện dùng token của AIA Qi Design System (`src/styles/tokens.css`).

## Chạy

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

Nút biểu tượng thanh trượt ở header mở khung **Cấu hình request** (URL, các giá trị đầu vào, chế độ chạy). `{{$guid}}` ở `correlationId` tự sinh GUID mới mỗi lần trigger.

## Chế độ chạy

| Chế độ | Trigger | Get result |
| --- | --- | --- |
| Mock: trigger thành công | `Succeeded` | trả dữ liệu mẫu |
| Mock: trigger chạy xong nhưng Failed | `Failed` (lỗi `LOOP_ITERATION_FAILED`), không hiện Get result | không có |
| Mock: lỗi server (500) | HTTP 500 | không có |
| Gọi API thật | gọi `triggerUrl` | gọi `getUrl` |

Dữ liệu mẫu nằm ở `src/data/mockResponses.js`.

## API Get result chưa implement

`getUrl` mặc định `http://localhost:5100/workflow-runs/{workflowRunId}` chỉ là địa chỉ giả định. Khi backend có API thật, sửa `getUrl` trong khung cấu hình (hoặc `DEFAULT_CONFIG` trong `src/App.jsx`) và, nếu response khác, chỉnh `src/lib/normalize.js` (`normalizeRunOutput`). Nếu workflow dùng giá trị `runStatus` thành công khác, sửa `SUCCESS_STATUS` trong `src/api/workflow.js`.

## CORS khi gọi API thật

`vite.config.js` proxy `/workflows` và `/workflow-runs` sang `http://localhost:5100`. Dùng URL tương đối như `/workflows/<id>/trigger?wait=true` để đi qua proxy, hoặc bật CORS ở backend nếu dùng URL tuyệt đối.

## Hình dạng kết quả trong `outputJson`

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

`outputJson` có thể là chuỗi JSON hoặc object. `data.result` có thể là một object (một tệp) hoặc mảng (nhiều tệp).

## Cấu trúc

```
src/
  api/workflow.js             trigger, get result, mock
  data/mockResponses.js       dữ liệu mẫu
  lib/normalize.js            output -> danh sách tệp, nhóm trường
  components/                 Header, ConfigPanel, RunCard, FileMenu, DocumentViewer, ResultPane
  styles/tokens.css           token design system
  styles/app.css              kiểu giao diện
```
