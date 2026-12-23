/** The art in use. Swap a piece here and the whole game follows. */
import { AUDIO, audioOn, characterKit, clipSounds, playSound } from './characters/index.ts';
import type { ArtKit } from './kit.ts';
import { drawArena, drawArenaMotion, drawMap, drawMapMotion } from './scenery/index.ts';
import { standIn } from './standin/index.ts';

export const art: ArtKit = {
  ...characterKit({ ...standIn, drawArena }),
  drawMap, drawMapMotion, drawArena, drawArenaMotion,
  clipSounds,
  playSound,
  setSound(on) { if (on) audioOn(); AUDIO.on = on; },
};
export * from './kit.ts';
