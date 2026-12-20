import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  base: '/alltime/',
  publicDir: false,
  build: { outDir: 'dist-alltime', rollupOptions: { input: resolve(import.meta.dirname, 'alltime.html') } },
  server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1' },
});
