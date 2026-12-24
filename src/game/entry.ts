// How Santa comes and goes: words, sounds and movement per entry style.
import type { EntryStyle, SfxId } from '../types';

export interface EntryInfo {
  /** Rooftop card, before the house. */
  go: string;
  /** After the last gift. */
  back: string;
  /** flue = inside the chimney, rope = open air above the hearth, climb = down a ladder, walk = through a door. */
  move: 'flue' | 'rope' | 'climb' | 'walk';
  soot: boolean;
  /** Sounds with delay in seconds. */
  inSfx: Array<[number, SfxId, number]>;
  outSfx: Array<[number, SfxId, number]>;
}

const CHIMNEY = { inSfx: [[0, 'chimney_down', 1]], outSfx: [[0, 'chimney_up', 1]] } satisfies Partial<EntryInfo>;
const steps = (n: number, gap: number): Array<[number, SfxId, number]> => Array.from({ length: n }, (_, i) => [i * gap, 'footstep', 0.8]);

export const ENTRY_INFO: Record<EntryStyle, EntryInfo> = {
  fireplace: { go: 'Tap to drop in', back: 'Back up the chimney!', move: 'flue', soot: true, ...CHIMNEY },
  range: { go: 'Tap to drop in', back: 'Back up the chimney!', move: 'flue', soot: true, ...CHIMNEY },
  irori: { go: 'Tap to slide down the rope', back: 'Back up the rope!', move: 'rope', soot: true, inSfx: [[0, 'whoosh', 0.8]], outSfx: [[0, 'whoosh', 0.8], [0.5, 'whoosh', 0.5]] },
  kamado: { go: 'Tap to climb down', back: 'Back up the smoke vent!', move: 'rope', soot: true, inSfx: [[0, 'whoosh', 0.8]], outSfx: [[0, 'whoosh', 0.8], [0.5, 'whoosh', 0.5]] },
  balcony: { go: 'Tap to sneak in', back: 'Back out to the balcony!', move: 'walk', soot: false, inSfx: steps(3, 0.24), outSfx: steps(4, 0.24) },
  ladder: { go: 'Tap to climb down', back: 'Back up the ladder!', move: 'climb', soot: false, inSfx: steps(4, 0.18), outSfx: steps(6, 0.18) },
  loft: { go: 'Tap to climb down', back: 'Back up the ladder!', move: 'climb', soot: false, inSfx: steps(4, 0.18), outSfx: steps(6, 0.18) },
};
