import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import type { Connect } from 'vite';
const routeFallback: Connect.NextHandleFunction = (request, response, next) => {
  const pathname = request.url?.split('?')[0];
  if (pathname === '/') {
    response.writeHead(302, { Location: '/km-prototype.html' });
    response.end();
    return;
  }
  if (pathname?.startsWith('/km-prototype.html/')) request.url = '/km-prototype.html';
  next();
};
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'km-prototype-entry',
      configureServer(server) {
        server.middlewares.use(routeFallback);
      },
      configurePreviewServer(server) {
        server.middlewares.use(routeFallback);
      }
    }
  ],
  cacheDir: '.km-prototype-cache',
  resolve: {
    alias: {
      '@@': path.resolve(__dirname, 'src')
    }
  },
  server: { open: '/km-prototype.html' },
  build: { outDir: 'dist-km-prototype', rollupOptions: { input: path.resolve(__dirname, 'km-prototype.html') } }
});
