// How Santa comes and goes: words, sounds and movement per entry style.
import type { EntryStyle, SfxId } from '../types';
import { type Key } from './i18n';

export interface EntryInfo {
  /** Rooftop card, under "TAP TO GO IN". */
  go: Key;
  /** After the last gift. */
  back: Key;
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
  fireplace: { go: 'go.fireplace', back: 'exit.chimney', move: 'flue', soot: true, ...CHIMNEY },
  range: { go: 'go.range', back: 'exit.chimney', move: 'flue', soot: true, ...CHIMNEY },
  irori: { go: 'go.irori', back: 'exit.rope', move: 'rope', soot: true, inSfx: [[0, 'rope_slide', 0.9]], outSfx: [[0, 'whoosh', 0.8], [0.5, 'whoosh', 0.5]] },
  kamado: { go: 'go.kamado', back: 'exit.vent', move: 'rope', soot: true, inSfx: [[0, 'rope_slide', 0.9]], outSfx: [[0, 'whoosh', 0.8], [0.5, 'whoosh', 0.5]] },
  balcony: { go: 'go.balcony', back: 'exit.balcony', move: 'walk', soot: false, inSfx: [[0, 'door_open', 0.7], ...steps(3, 0.24)], outSfx: [...steps(4, 0.24), [0.9, 'door_close', 0.7]] },
  ladder: { go: 'go.ladder', back: 'exit.ladder', move: 'climb', soot: false, inSfx: [[0, 'ladder_climb', 0.9]], outSfx: [[0, 'ladder_climb', 0.9]] },
  airlock: { go: 'go.airlock', back: 'exit.airlock', move: 'climb', soot: false, inSfx: steps(3, 0.24), outSfx: steps(4, 0.24) },
  loft: { go: 'go.loft', back: 'exit.ladder', move: 'climb', soot: false, inSfx: [[0, 'hatch_open', 0.8], [0.25, 'ladder_climb', 0.9]], outSfx: [[0, 'ladder_climb', 0.9], [1, 'hatch_open', 0.6]] },
};
