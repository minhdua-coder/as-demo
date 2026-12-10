import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy sang workflow server local (localhost:5100) để tránh lỗi CORS khi gọi API thật.
// Trong khung cấu hình, dùng URL tương đối như "/workflows/<id>/trigger?wait=true" để đi qua proxy.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/workflows': { target: 'http://localhost:5100', changeOrigin: true },
      // Get result: backend/ (đọc PostgreSQL aiagent_dev)
      '/workflow-runs': { target: 'http://localhost:5000', changeOrigin: true },
      // API đọc tệp theo caseDocumentVersionId, cũng do backend/ phục vụ
      '/api': { target: 'http://localhost:5000', changeOrigin: true }
    }
  }
});
