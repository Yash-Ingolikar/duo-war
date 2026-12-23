# Scenery

Plain canvas drawing, no image files. Four functions, all sizes in CSS pixels at any landscape shape:

| Function | When |
| --- | --- |
| `drawMap(ctx, map, buff, width, height, horizon)` | Once per map, buff and size, then cache |
| `drawArena(ctx, map, width, height, ground)` | Once per map and size, then cache |
| `drawMapMotion(ctx, map, buff, width, height, horizon, seconds)` | Every frame, on a clear layer in front of the troops |
| `drawArenaMotion(ctx, map, width, height, ground, seconds)` | Every frame, on a clear layer in front of the heroes |

Load the Modak font (Latin and Devanagari) before the first call: the neon signs use it.

- **Maps differ only in looks.** A buff changes sky, light and weather, never the shape of the place.
- **Fields stay pale and quiet**, with no strong red or blue, so both teams read. `FIELD_LIGHT` in `maps.ts` sets this.
- **No ink outlines.** Only fighters have them, so they always stand in front.
- **Duel light** comes from the middle, behind the fighters. `ARENA_LIGHT` has each arena's edge light and shadow colour.
- **Duel size:** scenery is drawn for heroes about 300 units tall, and one unit is `arenaScale(width, ground)` pixels.

`maps.ts` battle maps and buffs, `arenas.ts` duel places, `motion.ts` moving details, `props.ts` shared things, `paint.ts` brush.
