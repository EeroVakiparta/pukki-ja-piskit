// All houses. The engine sorts them by country and house number.
import type { LevelDef } from '../types';
import { USA } from './usa';
import { FINLAND } from './finland';
import { VIETNAM } from './vietnam';

export const LEVELS: LevelDef[] = [...USA, ...FINLAND, ...VIETNAM];
