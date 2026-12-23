/** Interface sounds, impacts and music, all made in code. Character voices come with the art. */
let ctx: AudioContext | null = null;
let out: GainNode;
let noise: AudioBuffer;
let beat = 0;
let nextNote = 0;
export type Mood = 'menu' | 'battle' | 'duel';
let mood: Mood = 'menu';
const KEY = 'bm-sound';
let on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* private window */ }

const VOLUME = 0.5;
/** Browsers only allow sound after a tap, so this is called from every tap. */
export function wake(): void {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume().catch(() => {}); return; }
  if (typeof AudioContext === 'undefined') return;
  ctx = new AudioContext();
  const soft = ctx.createDynamicsCompressor();
  out = ctx.createGain(); out.gain.value = on ? VOLUME : 0;
  out.connect(soft); soft.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  nextNote = ctx.currentTime + 0.1;
  setInterval(music, 90);
}
export const soundOn = () => on;
export function setSoundOn(value: boolean): void {
  on = value;
  wake();
  if (ctx) out.gain.value = on ? VOLUME : 0;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private window */ }
}
export function setMood(m: Mood): void { mood = m; }
/** Silent while the page is hidden. */
export function hush(quiet: boolean): void { if (ctx) void (quiet ? ctx.suspend() : ctx.resume()).catch(() => {}); }

function tone(from: number, to: number, seconds: number, type: OscillatorType = 'square', volume = 0.2, wait = 0): void {
  const t = ctx!.currentTime + wait;
  const o = ctx!.createOscillator(); const g = ctx!.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
  g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + seconds + 0.02);
}
function hiss(from: number, seconds: number, volume = 0.2, wait = 0, q = 1, type: BiquadFilterType = 'bandpass', to = from): void {
  const t = ctx!.currentTime + wait;
  const n = ctx!.createBufferSource(); const b = ctx!.createBiquadFilter(); const g = ctx!.createGain();
  n.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(from, t); b.frequency.exponentialRampToValueAtTime(to, t + seconds);
  g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  n.connect(b); b.connect(g); g.connect(out); n.start(t, Math.random() * 0.5, seconds + 0.05);
}

const SOUNDS = {
  tap: () => tone(620, 900, 0.07, 'triangle', 0.3),
  no: () => tone(180, 120, 0.12, 'square', 0.12),
  undo: () => tone(700, 420, 0.08, 'triangle', 0.25),
  tick: () => tone(1000, 1000, 0.05, 'square', 0.1),
  launch: () => { [262, 330, 392, 523].forEach((f, i) => tone(f, f * 1.01, 0.22, 'sawtooth', 0.13, i * 0.07)); tone(110, 45, 0.5, 'sine', 0.5); hiss(600, 0.5, 0.2, 0, 0.6, 'bandpass', 3000); },
  hit: () => { hiss(1500, 0.06, 0.16, 0, 0.8); tone(190, 90, 0.06, 'square', 0.05); },
  strong: () => { hiss(2400, 0.1, 0.24, 0, 0.7); tone(320, 80, 0.13, 'square', 0.12); },
  boom: () => { hiss(500, 0.25, 0.3, 0, 0.5, 'lowpass', 90); tone(130, 40, 0.25, 'sine', 0.35); },
  hero: () => { tone(160, 60, 0.16, 'sine', 0.4); hiss(300, 0.12, 0.22, 0, 0.7, 'lowpass'); },
  power: () => { tone(70, 520, 0.5, 'sawtooth', 0.2); hiss(300, 0.55, 0.3, 0, 0.8, 'bandpass', 5000); tone(90, 30, 1, 'sine', 0.6, 0.5); hiss(900, 0.9, 0.45, 0.5, 0.4, 'lowpass', 60); },
  block: () => { tone(1500, 1100, 0.1, 'square', 0.1); hiss(5000, 0.06, 0.2); },
  crack: () => { hiss(3000, 0.3, 0.35, 0, 0.6, 'bandpass', 400); tone(700, 90, 0.3, 'square', 0.14); },
  fight: () => { [392, 392, 587].forEach((f, i) => tone(f, f, i === 2 ? 0.5 : 0.12, 'sawtooth', 0.18, i * 0.14)); tone(90, 40, 0.6, 'sine', 0.6, 0.28); },
  gong: () => { tone(98, 92, 1.8, 'sine', 0.5); tone(196, 190, 1.2, 'triangle', 0.16); hiss(900, 0.8, 0.14, 0, 0.5, 'bandpass', 300); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 'square', 0.12, i * 0.12)),
  lose: () => [392, 349, 311, 233].forEach((f, i) => tone(f, f * 0.97, 0.3, 'triangle', 0.22, i * 0.2)),
};
export type SoundName = keyof typeof SOUNDS;
const GAP: Partial<Record<SoundName, number>> = { hit: 60, strong: 90, boom: 100, hero: 140, block: 60, tap: 25 };
const last: Partial<Record<SoundName, number>> = {};
export function play(name: SoundName): void {
  if (!ctx || !on || ctx.state !== 'running') return;
  const t = performance.now();
  if (t - (last[name] ?? -1e4) < (GAP[name] ?? 0)) return;
  last[name] = t;
  SOUNDS[name]();
}

// A light dhol-style loop with a five-note pluck on top.
const DHOL = [2, 0, 1, 1, 2, 0, 1, 0, 2, 1, 0, 1, 2, 0, 1, 1];
const TUNE = [0, -1, 4, -1, 3, -1, 2, 0, -1, 2, 3, -1, 4, 5, 4, -1];
const NOTE = [294, 349, 392, 440, 523, 587];
function music(): void {
  if (!ctx) return;
  if (!on || ctx.state !== 'running') { nextNote = ctx.currentTime + 0.1; return; }
  if (nextNote < ctx.currentTime - 0.5) nextNote = ctx.currentTime;
  while (nextNote < ctx.currentTime + 0.25) {
    const t = Math.max(0, nextNote - ctx.currentTime);
    const i = beat % 16; const bar = Math.floor(beat / 16) % 4;
    const v = mood === 'duel' ? 1.15 : mood === 'menu' ? 0.6 : 0.7;
    if (DHOL[i] === 2) tone(125, 52, 0.2, 'sine', 0.3 * v, t);
    if (DHOL[i] === 1) { tone(330, 230, 0.06, 'triangle', 0.1 * v, t); hiss(1900, 0.04, 0.06 * v, t); }
    if (TUNE[i] >= 0 && bar !== 3) { const f = NOTE[(TUNE[i] + bar) % 6]; tone(f, f, 0.16, 'triangle', 0.055 * v, t); }
    nextNote += mood === 'duel' ? 0.115 : 0.14;
    beat++;
  }
}
