import type { Army } from '../rules/index.ts';
import BotWorker from './worker.ts?worker&inline';
import type { Thinker } from './bot.ts';
import type { ThinkRequest } from './worker.ts';

/** A thinker backed by a worker. If workers aren't allowed here, every request fails and the bot copes. */
export function createThinker(): Thinker {
  let worker: Worker | null = null;
  let broken = false;
  let nextId = 1;
  const waiting = new Map<number, { resolve(a: Army): void; reject(e: unknown): void }>();
  const fail = (e: unknown) => {
    broken = true;
    console.warn('The Hard bot is thinking without its helper', e);
    for (const w of waiting.values()) w.reject(e);
    waiting.clear();
  };
  return (level, state, side, seed) => new Promise((resolve, reject) => {
    if (broken) return reject(new Error('no worker'));
    try {
      if (!worker) {
        worker = new BotWorker();
        worker.onmessage = (e: MessageEvent<{ id: number; army: Army }>) => {
          waiting.get(e.data.id)?.resolve(e.data.army);
          waiting.delete(e.data.id);
        };
        worker.onerror = fail;
      }
      const id = nextId++;
      waiting.set(id, { resolve, reject });
      worker.postMessage({ id, level, state, side, seed } satisfies ThinkRequest);
    } catch (e) { fail(e); reject(e); }
  });
}
