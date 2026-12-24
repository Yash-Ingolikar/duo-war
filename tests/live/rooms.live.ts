/**
 * The real room server, run by Cloudflare's own engine on this computer, with two real connections.
 * `npm run test:rooms`. Takes up to a minute because the duel runs in real time.
 */
import { mkdirSync } from 'node:fs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { unstable_startWorker } from 'wrangler';
import { Keys, fingerprint } from '../../src/sim/index.ts';
import { cleanCode } from '../../src/net/protocol.ts';
import { RoomClient, createRoom, type OnlineMatch } from '../../src/net/client.ts';

let worker: Awaited<ReturnType<typeof unstable_startWorker>>;
let origin = '';
const open: RoomClient[] = [];

beforeAll(async () => {
  mkdirSync('dist', { recursive: true }); // the config serves the built game from here
  worker = await unstable_startWorker({ config: 'wrangler.jsonc', dev: { server: { port: 0 }, persist: false, logLevel: 'warn' } });
  origin = (await worker.url).origin;
}, 60_000);
afterAll(async () => { for (const c of open) c.leave(); await worker?.dispose(); });

const token = () => crypto.randomUUID();
const until = async (what: string, ok: () => boolean, ms = 5_000) => {
  const end = Date.now() + ms;
  while (!ok()) {
    if (Date.now() > end) throw new Error(`Gave up waiting for: ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
};
const join = (code: string, t = token(), spare?: string) => {
  const c = new RoomClient({ code, origin, token: t, spare });
  open.push(c);
  return c;
};
/** Runs a device's match the way a screen would, sixty times a second. */
const animate = (c: RoomClient, each: (m: OnlineMatch) => void = () => {}) =>
  setInterval(() => { if (c.match) { each(c.match); c.match.runner.advance(0, () => {}); } }, 16);

/** Runs at the rival swinging, so the duel is over in well under a minute. */
const charge = (m: OnlineMatch) => {
  const f = m.runner.state.duel?.fighters;
  if (!f) return;
  const right = f[m.side === 0 ? 1 : 0].x > f[m.side].x;
  m.player.setKeys((right ? Keys.right : Keys.left) | Keys.attack | (m.runner.state.tick % 2 ? Keys.special : 0));
  m.player.power();
};

it.concurrent('makes a room, turns away strangers, and knows when a code is wrong', async () => {
  const code = await createRoom(origin);
  expect(cleanCode(code)).toBe(code);
  const a = join(code), b = join(code);
  await until('both seated', () => !!a.friend && !!b.friend);
  const c = join(code), d = join(code === 'AAAAA' ? 'BBBBB' : 'AAAAA');
  await until('answers', () => c.status === 'ended' && d.status === 'ended');
  expect(c.error).toBe('full');
  expect(d.error).toBe('no-room');
  expect((await fetch(`${origin}/api/rooms/nonsense!`)).status).toBe(404);
});

it.concurrent('plays a real duel to the end, through a lost connection, then a rematch', async () => {
  const code = await createRoom(origin, true);
  const mine = token();
  const a = join(code);
  await until('the first seat', () => a.status === 'online'); // so a is on the left
  const b = join(code, mine);
  await until('both seated', () => !!a.friend && !!b.friend);
  a.setHero(1); b.setHero(1);
  a.setReady(true); b.setReady(true);
  await until('the match', () => !!a.match && !!b.match);
  const timers = [
    animate(a, charge),
    animate(b, charge),
  ];
  await new Promise((r) => setTimeout(r, 7_000));
  // The same player from another tab: the old connection is told, and the new one catches up by itself.
  const again = join(code, mine);
  timers.push(animate(again, charge));
  await until('taking over', () => b.status === 'ended' && !!again.match && again.match.runner.state.phase === 'duel');
  expect(b.error).toBe('replaced');
  await until('the end', () => a.match!.runner.state.phase === 'over' && again.match!.runner.state.phase === 'over', 100_000);
  expect(fingerprint(a.match!.runner.state)).toBe(fingerprint(again.match!.runner.state));
  expect(a.match!.runner.result).toMatchObject({ reason: 'played' });
  const first = a.match!.runner.matchId;
  a.setReady(true); again.setReady(true);
  await until('the rematch', () => a.match!.runner.matchId === first + 1 && again.match!.runner.matchId === first + 1);
  again.leave();
  await until('the win', () => a.match!.runner.result?.reason === 'left');
  expect(a.match!.runner.result!.winner).toBe(a.side);
  timers.forEach(clearInterval);
}, 120_000);
