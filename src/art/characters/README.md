# Characters: shared drawing method

Plain ES modules, no build step, no image files. Yash approved this look and motion on 2026-12-24.

| File | Owner | What |
|---|---|---|
| core.js | Elements and heroes thread | drawing helpers, body solver, keyframes, team outline, sprite baking |
| fx.js, sound.js, sfx.js | Elements and heroes thread | effects, sound kit, CC0 recordings (credits in SOURCES.md) |
| stage.js, index.html, sheet.html, shot.cjs | Elements and heroes thread | viewer page and contact-sheet tools |
| elements.js, heroes.js | Elements and heroes thread | Weather troops, heroes |
| city.js | City thread | 10 City troops |
| midnight.js | Midnight thread | 9 Midnight troops (Juhn Sena is done) |

Edit only your own file. Register effects, sounds and shapes from your own file, so shared files never clash. If a shared helper needs changing, ask the owner.

## Team colours (settled)
1. A bright blue or red outline around every character. `drawTeam` / `renderFrame` add it; never draw it yourself.
2. The biggest garment uses `t.main` / `t.dark` / `t.light` (`const t = TEAMS[team]`): shirt, vest, jacket, dress or sash. At least a quarter of the body.
3. Do not use strong blue or red for anything else on a character. Neutral trousers, own accent colour (yellow, green, purple, white) for props.

## Units and look
y = 0 is the ground, y grows down, characters face right. A normal person is about 250 tall with a head about 40 tall (no big heads). Heroes are about 300. Light comes from the upper right. Ink outline comes from `cel`; each part gets a base and one hard shadow tone, plus an optional rim light on near parts only. Far arm and leg are darker. No gore. Parody characters get an original cartoon face, not a likeness.

## Defining a character
    define('juhn', { name, type, group: 'Midnight', cost, role, ranged: 1?, splash: units?, wide: 62,
      S, h: 250, box: [x, y, w, h], stride, lw: 1?, tip?, clips: { idle, walk, attack, hit, die } });
- `S.draw(p, team, phase, clip, t)` draws pose `p`. Set `S.hip` (hip height). For two-legged bodies use `solve(S, p)`; see SAM (heroes.js) and JUH (midnight.js).
- `box` must contain every pose, without root travel (`rx`, `ry`). Anything outside is cut off.
- `stride` = ground units per second in the walk clip = 2 * reach / (0.58 * duration), so feet do not slide.
- clip = `{ dur, loop, k, pose(t), ev: [[time, 'event']], trail: [[from, to]], land: [times damage lands] }`. `k` = cloth waves per clip (whole number for loops).
- Pose fields: `rx ry rr sx sy` whole body move, spin, squash; `al` alpha; `fl` white hit flash (1 at t = 0 of hit and die); `hx hy to tw hd` hips, lean, twist, head; `a1 a2` near arm (upper angle, elbow bend), `b1 b2` far arm; `nx ny nr` / `fx fy fr` near / far foot; `eye` open, mad, shut, happy, hurt, ko; `mo` mouth. Angles: 0 hangs down, 90 forward, 180 up.
- Typical lengths: idle 2.4 to 3.6 s, attack about 1 to 1.7 s, hit 0.45, die 1.5 to 3.

## Effects and sounds from your own file
    import { on, impact, FX, INKED, add, burst, UP, jolt } from './fx.js';
    import { sound, smp, tone, hiss, thump } from './sound.js';
    FX.note = (c, k, f) => {...}                 // draw a particle, k = age 0..1
    on('sing', a => a.shoot([40, -200], { kind: 'note', hit: 'noteHit', speed: 560, arc: 200, size: 1, spin: 0, trail: null }));
    impact('noteHit', (f, a) => add('star', f.x, f.y, a.s, .22));
    on('slap', a => { a.hit(150, -150); jolt(6, .07); });   // melee impact at character units
    sound('sing', v => {...}); sound('noteHit', v => {...});
Event names are global: prefix yours with the character id. `hurt`, `step1` (light), `step2` (heavy), `step3` (sandal), `leap`, `thud`, `thud2`, `poof`, `poof0` already exist. The sound named like the event plays by itself.

## Checking your work
    node shot.cjs /tmp/x.jpg juhn                          every clip, 7 frames each
    node shot.cjs /tmp/x.jpg juhn attack 0.4,0.72 1.6 600 520    chosen moments, larger
Then open index.html through any static server for motion, line-up and battle size.

## For the game
`renderFrame(id, clip, t, team, pixelsPerUnit)` returns `{ c, p, box }`: a canvas to use as a texture, drawn at `box` in units, moved by `p.rx, p.ry`, alpha `p.al`. `CHAR[id]` holds all the data above. Flip horizontally for the red side.
