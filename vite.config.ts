import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

// Relative paths, so the built game works from any folder or host.
export default defineConfig(({ command, mode }) => ({
  base: './',
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  // `npm run dev` also runs the online rooms, on this computer. The build stays a plain static site.
  plugins: command === 'serve' && mode === 'development' ? [cloudflare()] : [],
}));
