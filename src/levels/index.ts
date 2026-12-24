// All houses. The engine sorts them by country and house number.
import type { LevelDef } from '../types';
import { USA } from './usa';
import { FINLAND } from './finland';
import { SWITZERLAND } from './switzerland';
import { JAPAN } from './japan';
import { VIETNAM } from './vietnam';

export const LEVELS: LevelDef[] = [...USA, ...FINLAND, ...SWITZERLAND, ...JAPAN, ...VIETNAM];
