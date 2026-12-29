import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project site：https://js-mark.github.io/2026-coding-report/
// 本地预览同样通过 http://127.0.0.1:5173/2026-coding-report/ 访问。
export default defineConfig({
  base: '/2026-coding-report/',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: { target: 'es2022', sourcemap: false, chunkSizeWarningLimit: 1400 },
});
