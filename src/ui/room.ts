/** Playing a friend: making or joining a room, the lobby, the online match, and playing again. */
import '@fontsource/baloo-2/600.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/modak';
import './room.css';
import { MAPS, art, type MapId } from '../art/index.ts';
import { HEROES, type HeroId } from '../rules/index.ts';
import type { Side } from '../sim/index.ts';
import { RoomClient, createRoom, type OnlineMatch } from '../net/client.ts';
import { CODE_LENGTH, cleanCode, type Result, type RoomError, type SeatView } from '../net/protocol.ts';
import { startMatchScreen } from './match-screen.ts';

const MAP_NAMES: Record<MapId, string> = { blossom: 'Cherry blossom', volcano: 'Volcano', rooftop: 'Neon rooftop' };
const COLORS = ['var(--blue)', 'var(--red)'] as const;

const WHY: Record<RoomError, string> = {
  'no-room': "There is no room with that code. Rooms close ten minutes after everyone leaves.",
  full: 'That room already has two players.',
  version: 'The game was just updated. Reload the page on both devices, then join again.',
  replaced: 'This room is now open in another tab or on another screen.',
  'bad-message': 'Something went wrong with the connection. Join again to carry on.',
};

type Child = Node | string | null | false | undefined;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children.filter((c): c is Node | string => !!c || c === ''));
  return e;
}
const button = (text: string, onclick: () => void, className = '') => el('button', { type: 'button', textContent: text, onclick, className });

/** Works without https too, so a phone can join over home Wi-Fi during testing. */
const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
function remembered(store: Storage): string {
  try {
    const old = store.getItem('bawaal-player');
    if (old) return old;
    const token = newToken();
    store.setItem('bawaal-player', token);
    return token;
  } catch { return newToken(); } // private browsing: a reload just won't find its seat again
}
function setAddress(code: string | null): void {
  const url = new URL(location.href);
  if (code) url.searchParams.set('room', code); else url.searchParams.delete('room');
  history.replaceState(null, '', url);
}
async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* not allowed without https */ }
  const area = el('textarea', { value: text });
  area.style.cssText = 'position:fixed;opacity:0';
  document.body.append(area);
  area.select();
  const done = document.execCommand('copy');
  area.remove();
  return done;
}

const pictures = new Map<string, HTMLCanvasElement>();
function heroPicture(hero: HeroId, side: Side): HTMLCanvasElement {
  const name = `${hero} ${side}`;
  let c = pictures.get(name);
  if (!c) {
    const { left, right, up, down } = art.heroBox;
    // Boxes leave room for big swings. A standing hero only needs the middle.
    const half = Math.min(Math.max(left, right), art.personHeight * 0.75);
    const top = Math.min(up, art.personHeight * 1.4);
    const scale = 260 / (top + down);
    c = el('canvas', { width: Math.round(half * 2 * scale), height: 260 });
    const ctx = c.getContext('2d')!;
    ctx.scale(scale * (side === 0 ? 1 : -1), scale);
    ctx.translate(side === 0 ? half : -half, top);
    art.drawHero(ctx, hero, 'idle', 0, side);
    pictures.set(name, c);
  }
  return copyCanvas(c);
}
function mapPicture(map: MapId): HTMLCanvasElement {
  let c = pictures.get(map);
  if (!c) {
    c = el('canvas', { width: 640, height: 320 });
    art.drawMap(c.getContext('2d')!, map, -1, 640, 320, 150);
    pictures.set(map, c);
  }
  return copyCanvas(c);
}
function copyCanvas(from: HTMLCanvasElement): HTMLCanvasElement {
  const c = el('canvas', { width: from.width, height: from.height });
  c.getContext('2d')!.drawImage(from, 0, 0);
  return c;
}

/**
 * Shows the rooms inside `root`. With a code it joins that room straight away, for shared links.
 * `onExit` runs when the player goes back to the menu.
 */
export function openRoom(root: HTMLElement, code?: string, onExit: () => void = () => location.assign(location.pathname)): { dispose(): void } {
  const page = el('div', { className: 'rm' });
  root.append(page);
  let client: RoomClient | null = null;
  let screen: { notice(text: string | null): void; dispose(): void } | null = null;
  let match: OnlineMatch | null = null;
  let ending: { panel: HTMLElement; winner: number } | null = null;
  let copied = false;
  let gone = false;

  const show = (...children: Child[]) => page.replaceChildren(...children.filter((c): c is Node | string => !!c));
  const close = () => {
    gone = true;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('online', onOnline);
    client?.leave();
    screen?.dispose();
    page.remove();
  };
  const exit = () => { setAddress(null); close(); onExit(); };

  // ---- the way in ----

  function entry(problem = ''): void {
    setAddress(null);
    const error = el('p', { className: 'rm-error', role: 'alert', textContent: problem });
    const input = el('input', {
      maxLength: CODE_LENGTH + 2, autocomplete: 'off', spellcheck: false, ariaLabel: 'Room code', placeholder: 'ABCDE',
    });
    input.setAttribute('autocapitalize', 'characters');
    const make = button('Create a room', async () => {
      make.disabled = true;
      error.textContent = '';
      try {
        const made = await createRoom(location.origin, new URLSearchParams(location.search).has('duel'));
        if (!gone) join(made);
      } catch {
        make.disabled = false;
        error.textContent = "Couldn't reach the room server. Check your connection and try again.";
      }
    }, 'rm-big');
    const form = el('form', {
      onsubmit: (e) => {
        e.preventDefault();
        const typed = cleanCode(input.value);
        if (typed) join(typed);
        else error.textContent = `A room code is ${CODE_LENGTH} letters. It never has I, L or O.`;
      },
    }, el('label', {}, 'Have a code?', input), el('button', { type: 'submit', textContent: 'Join' }));
    show(el('h1', { textContent: 'Play a friend' }), el('div', { className: 'rm-ways' }, make, form), error, button('Back to menu', exit, 'rm-plain'));
  }

  function join(to: string): void {
    setAddress(to);
    client = new RoomClient({
      code: to, origin: location.origin, token: remembered(sessionStorage), spare: remembered(localStorage),
      onChange: draw, onMatch: begin, onResult: () => draw(),
    });
    draw();
  }

  // ---- the lobby ----

  function draw(): void {
    if (gone || !client) return;
    if (client.status === 'ended') {
      const why = client.error ? WHY[client.error] : '';
      endMatch();
      client = null;
      return entry(why);
    }
    if (screen) return drawEnding();
    if (!client.lobby) {
      return show(el('h1', { textContent: 'Joining the room' }), el('p', { textContent: client.struggling ? "Can't reach the room yet. Still trying." : '' }), button('Cancel', exit, 'rm-plain'));
    }
    drawLobby(client);
  }

  function drawLobby(c: RoomClient): void {
    // Everything is redrawn on each change, so put the keyboard back where it was.
    const focused = (document.activeElement as HTMLElement | null)?.dataset?.key;
    const lobby = c.lobby!;
    const me = c.me!;
    const friend = c.friend;
    const offline = c.status !== 'online';
    const link = `${location.origin}${location.pathname}?room=${lobby.code}`;

    const seat = (side: Side, view: SeatView | null, name: string) => {
      const box = el('div', { className: view ? 'rm-seat' : 'rm-seat empty' });
      box.style.setProperty('--c', COLORS[side]);
      if (!view) { box.append(el('p', { textContent: 'Your friend appears here' })); return box; }
      const tag = !view.connected ? 'Connection lost' : view.ready ? 'Ready' : 'Choosing';
      box.append(heroPicture(view.hero, side), el('b', { textContent: name }), HEROES[view.hero].name,
        el('span', { className: `rm-tag${view.ready ? ' on' : ''}`, textContent: tag }));
      return box;
    };
    const pick = (key: string, on: boolean, disabled: boolean, picture: HTMLCanvasElement, text: string, choose: () => void) => {
      const b = el('button', { type: 'button', onclick: choose, disabled, ariaPressed: String(on) }, picture, text);
      b.dataset.key = key;
      return b;
    };
    const heroes = el('div', { className: 'rm-pick rm-heroes', role: 'group', ariaLabel: 'Your hero' },
      ...HEROES.map((h) => pick(`hero${h.id}`, me.hero === h.id, offline, heroPicture(h.id, c.side), h.name, () => c.setHero(h.id))));
    const maps = el('div', { className: 'rm-pick', role: 'group', ariaLabel: 'Map' },
      ...MAPS.map((m, i) => pick(`map${i}`, lobby.map === i, offline || !c.isOwner, mapPicture(m), MAP_NAMES[m], () => c.setMap(i))));

    const invite = el('div', { className: 'rm-row' },
      button(copied ? 'Link copied' : 'Copy link', async () => { copied = await copy(link); draw(); }),
      'share' in navigator && button('Share', () => { navigator.share({ title: 'Bawaal Morcha', text: `Fight me in Bawaal Morcha. Room ${lobby.code}`, url: link }).catch(() => {}); }));
    const local = ['localhost', '127.0.0.1'].includes(location.hostname);

    const ready = button(me.ready ? 'Ready!' : 'Ready', () => c.setReady(!me.ready), `rm-big${me.ready ? ' on' : ''}`);
    ready.disabled = offline || !friend?.connected;
    ready.dataset.key = 'ready';
    ready.ariaPressed = String(me.ready);
    const status = offline ? 'Connection lost. Reconnecting.'
      : !friend ? 'Send the link or the code to your friend.'
        : !friend.connected ? 'Your friend lost connection. They can open the link again.'
          : me.ready ? 'Waiting for your friend to press Ready.'
            : friend.ready ? 'Your friend is ready.' : 'The battle starts when you both press Ready.';

    const mid = el('div', { className: 'rm-mid' },
      !friend && el('div', { className: 'rm-row' }, el('span', { className: 'rm-code', textContent: lobby.code }), invite),
      !friend && el('p', { className: 'rm-link', textContent: local ? 'This link works in another window on this computer. For a phone on the same Wi-Fi, open the Network address shown in the terminal and type the code.' : link }),
      heroes, maps,
      !c.isOwner && el('p', { className: 'rm-link', textContent: 'Your friend chooses the map.' }),
      el('p', { textContent: status, role: 'status' }),
      el('div', { className: 'rm-row' }, ready, button('Leave room', exit, 'rm-plain')));
    const names = c.side === 0 ? ['You', 'Your friend'] : ['Your friend', 'You'];
    show(el('div', { className: 'rm-lobby' }, seat(0, lobby.seats[0], names[0]), mid, seat(1, lobby.seats[1], names[1])));
    if (focused) page.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus();
  }

  // ---- the match ----

  function begin(next: OnlineMatch): void {
    endMatch();
    match = next;
    ending = null;
    page.hidden = true;
    screen = startMatchScreen({
      runner: next.runner,
      player: next.player,
      map: MAPS[next.map],
      names: next.side === 0 ? ['You', 'Friend'] : ['Friend', 'You'],
      onExit: exit,
      onOver: (winner) => {
        ending = { panel: el('div', { className: 'rm' }), winner };
        ending.panel.style.position = 'static';
        drawEnding();
        return ending.panel;
      },
    });
  }
  function endMatch(): void {
    screen?.dispose();
    screen = null;
    match = null;
    ending = null;
    page.hidden = false;
  }

  /** A line over the battle while someone's connection is down. */
  function watch(): void {
    if (!screen || !client || !match) return;
    const friend = client.friend;
    let text: string | null = null;
    if (match.runner.state.phase !== 'over') {
      if (client.status !== 'online') text = 'Connection lost. Reconnecting.';
      else if (match.runner.catchingUp) text = 'Catching up with the battle.';
      else if (friend && !friend.connected && friend.losesAt !== null) {
        const left = Math.max(0, Math.ceil((friend.losesAt - client.now()) / 1000));
        text = `Your friend lost connection. You win in ${left} seconds unless they return.`;
      }
    }
    screen.notice(text);
  }

  function drawEnding(): void {
    if (!ending || !client || !match) return;
    const c = client;
    const result: Result | null = match.runner.result;
    const won = ending.winner === match.side;
    const title = ending.winner === 2 ? 'A tie!' : won ? 'You win!' : 'You lose';
    const why = result?.reason === 'left' && won ? 'Your friend left the battle.'
      : result?.reason === 'away' ? (won ? 'Your friend was away too long.' : 'You were away for more than 60 seconds.')
        : ending.winner === 2 ? 'Both heroes fell together.' : '';
    const friend = c.friend;
    const again = button(c.me?.ready ? 'Waiting for your friend' : friend?.ready ? 'Accept rematch' : 'Rematch', () => c.setReady(!c.me?.ready), `rm-big${c.me?.ready ? ' on' : ''}`);
    again.disabled = c.status !== 'online' || !friend?.connected;
    const status = c.status !== 'online' ? 'Connection lost. Reconnecting.' : !friend ? 'Your friend has left the room.'
      : !friend.connected ? 'Your friend is not connected right now.' : friend.ready && !c.me?.ready ? 'Your friend wants a rematch.' : '';
    ending.panel.replaceChildren(
      el('h1', { textContent: title }), ...(why ? [el('p', { textContent: why })] : []), el('p', { textContent: status, role: 'status' }),
      el('div', { className: 'rm-row' }, again, button('Change hero or map', () => { c.setReady(false); endMatch(); draw(); }), button('Leave room', exit, 'rm-plain')));
  }

  const onVisible = () => client?.setHidden(document.hidden);
  const onOnline = () => client?.wake();
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', onOnline);
  const timer = setInterval(watch, 250);

  void art.load().then(() => {
    if (gone) return;
    const given = code === undefined ? null : cleanCode(code);
    if (given) join(given); else entry(code === undefined ? '' : 'That link has no valid room code in it.');
  });
  return { dispose: close };
}
