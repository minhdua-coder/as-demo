import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api sang backend local để tránh lỗi CORS khi gọi API thật.
// Dùng URL "/api/underwriting/extract-evaluate" trong khung cấu hình để đi qua proxy.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true }
    }
  }
});
