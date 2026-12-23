/**
 * Runs the online rooms inside `npm run dev`, on this computer, with Cloudflare's own engine.
 * Nothing goes online and no account is needed. The page finds them at /api, as it will once published.
 */
import { mkdirSync } from 'node:fs';
import type { Plugin } from 'vite';

export function localRooms(): Plugin {
  let stop: (() => Promise<void>) | undefined;
  return {
    name: 'local-rooms',
    apply: (_, { command, mode }) => command === 'serve' && mode === 'development',
    async config() {
      try {
        const { unstable_startWorker } = await import('wrangler');
        mkdirSync('dist', { recursive: true }); // the Worker's settings expect the built game here
        const worker = await unstable_startWorker({ config: 'wrangler.jsonc', dev: { server: { hostname: '127.0.0.1', port: 0 }, persist: false, logLevel: 'warn' } });
        await worker.ready;
        stop = () => worker.dispose();
        const target = (await worker.url).origin.replace('localhost', '127.0.0.1');
        return { server: { proxy: { '/api': { target, ws: true } } } };
      } catch (error) {
        console.warn('\nOnline rooms could not start, so "Play a friend" will not work. Everything else will.\n', error, '\n');
        return {};
      }
    },
    configureServer(server) {
      server.httpServer?.once('close', () => { void stop?.(); });
    },
  };
}
