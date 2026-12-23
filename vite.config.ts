import { defineConfig } from 'vite';

// Relative paths, so the built game works from any folder or host.
export default defineConfig({
  base: './',
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
