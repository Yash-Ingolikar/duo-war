/** The Cloudflare side: serves the game, makes room codes, and keeps each room in its own Durable Object. */
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_LENGTH, CODE_LETTERS, PING, PONG, SILENT_MS, cleanCode, parseClientMessage, type RoomError, type RoomMessage,
} from '../src/net/protocol.ts';
import { SIDES, type Side } from '../src/sim/index.ts';
import { Room, newRoom, type RoomData } from './room.ts';

interface Env { ROOMS: DurableObjectNamespace<RoomObject> }

/** Busy moments, such as the duel, are saved together this often instead of on every button. */
const SAVE_EVERY_MS = 1_000;

const randomInt = (below: number): number => {
  const limit = Math.floor(2 ** 32 / below) * below;
  for (;;) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0];
    if (n < limit) return n % below;
  }
};

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/rooms') {
      if (request.method !== 'POST') return new Response('Use POST', { status: 405 });
      for (let tries = 0; tries < 10; tries++) {
        const code = Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('');
        if (await env.ROOMS.getByName(code).create(code, url.searchParams.has('duel'))) return Response.json({ code });
      }
      return new Response('No free room code', { status: 503 });
    }
    const code = cleanCode(/^\/api\/rooms\/([^/]+)$/.exec(url.pathname)?.[1] ?? '');
    if (!code) return new Response('Not found', { status: 404 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    return env.ROOMS.getByName(code).fetch(request);
  },
} satisfies ExportedHandler<Env>;

export class RoomObject extends DurableObject<Env> {
  private room: Room | null = null;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG));
    void ctx.blockConcurrencyWhile(async () => {
      const data = await ctx.storage.get<RoomData>('room');
      if (data) this.open(data);
    });
  }

  /** Makes the room, unless the code is taken. */
  async create(code: string, duelOnly: boolean): Promise<boolean> {
    if (this.room) return false;
    this.open(newRoom(code, Date.now(), duelOnly));
    await this.save();
    return true;
  }

  override async fetch(): Promise<Response> {
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ since: Date.now() });
    // Said over the connection, because a browser can't read why an upgrade was refused.
    if (!this.room) this.refuse(server, 'no-room');
    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const room = this.room;
    if (!room) return this.refuse(ws, 'no-room');
    const now = Date.now();
    const m = parseClientMessage(raw);
    if (!m) return this.refuse(ws, 'bad-message');
    const side = this.sideOf(ws);
    if (m.t === 'hello') {
      if (side !== null) return;
      const before = [this.socket(0), this.socket(1)];
      const attach = (s: Side) => {
        const old = before[s];
        if (old) { old.serializeAttachment({}); this.refuse(old, 'replaced'); }
        ws.serializeAttachment({ side: s, since: now });
      };
      // The room answers during hello(), so the connection has to be known by then.
      this.greeting = { ws, attach };
      const answer = room.hello(now, m);
      this.greeting = null;
      if (typeof answer === 'string') return this.refuse(ws, answer);
    } else if (side !== null) {
      room.message(now, side, m);
      if (m.t === 'leave') { ws.serializeAttachment({}); ws.close(1000, 'left'); }
    }
    await this.after(now);
  }
  private greeting: { ws: WebSocket; attach: (side: Side) => void } | null = null;

  override async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    const side = this.sideOf(ws);
    ws.serializeAttachment({});
    try { ws.close(code === 1005 || code === 1006 || code === 1015 ? 1000 : code); } catch { /* already closed */ }
    await this.gone(side);
  }
  override async webSocketError(ws: WebSocket): Promise<void> {
    const side = this.sideOf(ws);
    ws.serializeAttachment({});
    await this.gone(side);
  }
  private async gone(side: Side | null): Promise<void> {
    if (side === null || !this.room) return;
    this.room.drop(Date.now(), side);
    await this.after(Date.now());
  }

  override async alarm(): Promise<void> {
    const room = this.room;
    if (!room) return;
    const now = Date.now();
    for (const side of SIDES) {
      if (!room.data.seats[side]?.connected) continue;
      const ws = this.socket(side);
      const seen = ws ? this.lastSeen(ws) : now;
      if (ws && now - seen < SILENT_MS) continue;
      // A phone that lost signal never says goodbye.
      if (ws) { ws.serializeAttachment({}); try { ws.close(4000, 'silent'); } catch { /* already closed */ } }
      room.drop(now, side, seen);
    }
    room.tick(now);
    if (room.isExpired(now)) {
      this.room = null;
      if (this.saveTimer) clearTimeout(this.saveTimer);
      this.saveTimer = null;
      await this.ctx.storage.deleteAll();
      return;
    }
    await this.save();
  }

  // ---- helpers ----

  private open(data: RoomData): void {
    this.room = new Room(data, (side, message) => this.tell(side, message), () => randomInt(2 ** 31));
  }
  private tell(side: Side, message: RoomMessage): void {
    if (this.greeting && message.t === 'welcome') this.greeting.attach(side);
    try { this.socket(side)?.send(JSON.stringify(message)); } catch { /* its close event is on the way */ }
  }
  private refuse(ws: WebSocket, error: RoomError): void {
    try {
      ws.send(JSON.stringify({ t: 'error', error } satisfies RoomMessage));
      ws.close(4001, error);
    } catch { /* already closed */ }
  }
  private sideOf(ws: WebSocket): Side | null {
    return (ws.deserializeAttachment() as { side?: Side } | null)?.side ?? null;
  }
  private socket(side: Side): WebSocket | undefined {
    return this.ctx.getWebSockets().find((ws) => this.sideOf(ws) === side);
  }
  private lastSeen(ws: WebSocket): number {
    const since = (ws.deserializeAttachment() as { since?: number } | null)?.since ?? 0;
    return Math.max(since, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0);
  }

  private async after(now: number): Promise<void> {
    const room = this.room;
    if (!room?.dirty) return;
    if (room.urgent) return this.save();
    this.saveTimer ??= setTimeout(() => { this.saveTimer = null; void this.save(); }, SAVE_EVERY_MS);
    // The alarm set earlier still stands unless something is now due sooner, such as the end of a match.
    if (room.data.match?.claimedAt) await this.ctx.storage.setAlarm(room.nextDue(now));
  }
  private async save(): Promise<void> {
    const room = this.room;
    if (!room) return;
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = null;
    room.dirty = room.urgent = false;
    await this.ctx.storage.put('room', room.data);
    await this.ctx.storage.setAlarm(room.nextDue(Date.now()));
  }
}
