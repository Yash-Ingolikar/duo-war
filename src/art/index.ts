/** The art in use. Swap a kit here and the whole game follows. */
import type { ArtKit } from './kit.ts';
import { standIn } from './standin/index.ts';

export const art: ArtKit = standIn;
export * from './kit.ts';
