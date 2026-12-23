// Sound kit: free CC0 recordings (sfx.js) plus sounds made in code. Add one with sound('name', v => {...}), v = volume.
import { SFX_B64 } from './sfx.js';
const rnd = (a, b) => a + Math.random() * (b - a);
export let ac = null, out; export const AUDIO = { on: false }; const buf = {}, last = {};
export function audioOn() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const cp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .8; out.connect(cp); cp.connect(ac.destination);
    for (const k in SFX_B64) { const b = atob(SFX_B64[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); ac.decodeAudioData(u.buffer, d => buf[k] = d, () => {}); }
    const n = buf.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ac.resume();
}
export function env(v, at, a, dur) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + dur); g.connect(out); return g; }
export function smp(k, v = 1, rate = 1, wait = 0) { if (!buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * rnd(.95, 1.05); g.gain.value = v; s.connect(g); g.connect(out); s.start(ac.currentTime + wait); }
export function tone(type, f0, f1, dur, v, wait = 0, a = .005) { const t = ac.currentTime + wait, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(env(v, t, a, dur)); o.start(t); o.stop(t + dur + .02); }
export function hiss(f0, f1, q, dur, v, wait = 0, a = .01) { const t = ac.currentTime + wait, s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = buf.noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(b); b.connect(env(v, t, a, dur)); s.start(t, Math.random() * .3, dur + .02); }
export function quack(v, f = 310, wait = 0, dur = .17) {
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = env(v, t, .012, dur); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .85, t); o.frequency.linearRampToValueAtTime(f * 1.1, t + .03); o.frequency.exponentialRampToValueAtTime(f * .7, t + dur);
  for (const [c, q, w] of [[1150, 5, 1.5], [2300, 7, .9], [650, 3, .5]]) { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = c; b.Q.value = q; k.gain.value = w; o.connect(b); b.connect(k); k.connect(g); }
  o.start(t); o.stop(t + dur + .02);
}
export const thump = (v, f = 120) => tone('sine', f, 38, .3, v);
export const SND = {
  quack: v => { quack(v * .6); quack(v * .55, 290, .2); }, inhale: v => hiss(500, 1900, 3, .32, v * .35, 0, .2), spit: v => { smp('squirt', v * .9, 1.15); hiss(2600, 700, 1.2, .22, v * .5); quack(v * .22, 380, 0, .1); },
  splash: v => { smp('splash1', v * .9); smp('hit1', v * .5, .9); }, step1: v => tone('triangle', 420, 190, .05, v * .16), step2: v => { tone('sine', 130, 55, .1, v * .5); hiss(900, 300, 1, .06, v * .16); }, step3: v => { tone('triangle', 330, 120, .06, v * .28); hiss(1500, 500, 1, .07, v * .14); },
  leap: v => { smp('spring', v * .28, .9); smp('swish1', v * .35, .6); }, slam: v => { smp('slam1', v); smp('boom', v * .55, .8); thump(v * .9); }, thud: v => { smp('slam2', v * .7); thump(v * .5, 100); }, thud2: v => { smp('hit3', v * .4, .7); thump(v * .25, 90); },
  wave: v => { smp('swish3', v * .16, .8); smp('swish3', v * .16, .9, .2); smp('swish3', v * .16, .8, .4); }, poof: v => { hiss(900, 200, .8, .35, v * .6); tone('sine', 500, 900, .12, v * .15); },
  draw: v => smp('blade2', v * .35), slash1: v => { smp('swish2', v * .7, .75); smp('blade1', v * .4, 1.1); }, slash2: v => { smp('swish1', v * .7, .95); smp('blade1', v * .4, 1.3); }, cut1: v => { smp('hit2', v * .9); smp('metal', v * .35, 1.5); }, cut2: v => { smp('hit3', v, 1.05); smp('metal', v * .4, 1.8); thump(v * .4); },
  hurtDuck: v => { smp('hit1', v * .9); quack(v * .6, 430, .02, .14); }, hurtJuhn: v => { smp('hit2', v * .9, .9); thump(v * .5); }, hurtSam: v => { smp('hit3', v * .9); smp('metal', v * .3, 1.1); },
  launch: v => { smp('hit3', v); quack(v * .6, 460, .02, .3); tone('sine', 500, 1900, .85, v * .13, .08, .1); }, twinkle: v => [1568, 2093, 3136].forEach((f, i) => tone('sine', f, f, .35, v * .14, i * .06)),
  plant: v => { smp('blade2', v * .6, .8); smp('hit1', v * .6, .7); }, petals: v => [659, 988, 1319, 1976].forEach((f, i) => tone('sine', f, f, .9, v * .1, i * .11, .02))
};
export function play(k, vol = 1, gap = 0) { if (!AUDIO.on || !ac || ac.state !== 'running' || !SND[k]) return; const n = performance.now(); if (n - (last[k] || -1e4) < gap) return; last[k] = n; SND[k](vol); }

export const sound = (name, fn) => { SND[name] = fn; };
sound('hurt', v => { smp('hit2', v * .9); thump(v * .4); }); sound('poof0', v => SND.poof(v));
