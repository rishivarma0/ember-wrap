import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/instagram-wrapped/' : '/',
  server: { host: '127.0.0.1', hmr: false },
  preview: { host: '127.0.0.1' },
});
