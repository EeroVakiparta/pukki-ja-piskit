// Short helpers that keep the house files readable. All positions are tiles,
// counted from 0 at the top-left corner of the grid.
import { ENTRY, type BreedId, type DogDef, type EntryStyle, type FurnitureDef, type FurnitureKind, type LevelDef, type PickupDef, type PickupKind, type StoreyDef, type StoreyPos } from '../types';

/** Standard footprints (w x h). A rug has no standard size. */
export const FOOTPRINT: Record<Exclude<FurnitureKind, 'rug'>, readonly [number, number]> = {
  fireplace: [2, 1], tree: [2, 2], sofa: [3, 1], armchair: [1, 1], table: [2, 2], coffeetable: [2, 1],
  bed: [2, 3], bookshelf: [2, 1], cabinet: [1, 1], kitchen: [3, 1], plant: [1, 1], dogbed: [1, 1],
  toybox: [1, 1], lamp: [1, 1], special: [2, 1], stove: [1, 1], scooter: [2, 1], altar: [2, 1],
  watertank: [2, 2], laundry: [2, 1], hay: [1, 1], cow: [2, 1], bench: [2, 1],
};
/** Other footprints that the art knows. */
export const ALT_FOOTPRINT: Partial<Record<FurnitureKind, ReadonlyArray<readonly [number, number]>>> = {
  stove: [[2, 1], [2, 2]], scooter: [[1, 2]], bench: [[1, 2]],
};

/** Piece of furniture with its standard footprint; (tx, ty) = top-left tile. */
export function put(kind: Exclude<FurnitureKind, 'rug'>, tx: number, ty: number, variant?: number): FurnitureDef {
  const [w, h] = FOOTPRINT[kind];
  return variant === undefined ? { kind, tx, ty, w, h } : { kind, tx, ty, w, h, variant };
}
/** A piece in one of its other sizes, e.g. sized('stove', 3, 2, 2, 2) = Swiss Kachelofen. */
export const sized = (kind: 'stove' | 'scooter' | 'bench', tx: number, ty: number, w: number, h: number, variant?: number): FurnitureDef =>
  (variant === undefined ? { kind, tx, ty, w, h } : { kind, tx, ty, w, h, variant });
/** The way in and out: put it against a north wall with both tiles below it free. */
export const entry = (style: EntryStyle, tx: number, ty: number): FurnitureDef => put('fireplace', tx, ty, ENTRY[style]);
export const rug = (tx: number, ty: number, w: number, h: number, variant = 0): FurnitureDef => ({ kind: 'rug', tx, ty, w, h, variant });

export const awake = (breed: BreedId, tx: number, ty: number): DogDef => ({ breed, tx, ty });
export const asleep = (breed: BreedId, tx: number, ty: number): DogDef => ({ breed, tx, ty, asleep: true });
/** Walks between the waypoints in a loop, starting towards the first one. */
export const patrol = (breed: BreedId, tx: number, ty: number, ...way: Array<[number, number]>): DogDef => ({ breed, tx, ty, patrol: way });

export const item = (kind: PickupKind, tx: number, ty: number): PickupDef => ({ kind, tx, ty });

// ------------------------------------------------- storeys, stairs, lifts ----

/** One storey. Dogs, pickups, furniture and labels may be left out. */
export const storey = (name: string, s: Pick<StoreyDef, 'grid' | 'floors'> & Partial<StoreyDef>): StoreyDef =>
  ({ furniture: [], dogs: [], pickups: [], ...s, name });
/** A house with a single storey: `...oneStorey({ grid, floors, furniture, dogs, pickups })`. */
export const oneStorey = (s: Omit<StoreyDef, 'name'>): Pick<LevelDef, 'storeys' | 'links'> => ({ storeys: [{ name: '1', ...s }], links: [] });

type Link = LevelDef['links'][number];
const link = (kind: Link['kind']) => (aStorey: number, ax: number, ay: number, bStorey: number, bx: number, by: number): Link =>
  ({ kind, a: { storey: aStorey, tx: ax, ty: ay }, b: { storey: bStorey, tx: bx, ty: by } });
/** Stairs between two 'S' tiles: stairs(storeyIndex, tx, ty, otherStoreyIndex, tx, ty). Works both ways. */
export const stairs = link('stairs');
/** Same for a ladder. */
export const ladder = link('ladder');
/** Elevator with its 'L' tile in the same place on every storey it serves. The cabin opens to the south. */
export const elevator = (tx: number, ty: number, ...storeys: number[]): { stops: StoreyPos[] } => ({ stops: storeys.map((storey) => ({ storey, tx, ty })) });
/** Elevator whose tile sits elsewhere on some storeys: elevatorAt([0, 6, 5], [1, 6, 7]). */
export const elevatorAt = (...stops: Array<[storey: number, tx: number, ty: number]>): { stops: StoreyPos[] } => ({ stops: stops.map(([storey, tx, ty]) => ({ storey, tx, ty })) });
