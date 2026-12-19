import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/la-casita-manteles/' : '/',
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    target: 'es2022',
  },
});
