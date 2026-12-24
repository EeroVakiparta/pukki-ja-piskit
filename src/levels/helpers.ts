// Short helpers that keep the house files readable. All positions are tiles,
// counted from 0 at the top-left corner of the grid.
import type { BreedId, DogDef, FurnitureDef, FurnitureKind, PickupDef, PickupKind } from '../types';

/** Standard footprints (w x h). A rug has no standard size. */
export const FOOTPRINT: Record<Exclude<FurnitureKind, 'rug'>, readonly [number, number]> = {
  fireplace: [2, 1], tree: [2, 2], sofa: [3, 1], armchair: [1, 1], table: [2, 2], coffeetable: [2, 1],
  bed: [2, 3], bookshelf: [2, 1], cabinet: [1, 1], kitchen: [3, 1], plant: [1, 1], dogbed: [1, 1],
  toybox: [1, 1], lamp: [1, 1], special: [2, 1],
};

/** Piece of furniture with its standard footprint; (tx, ty) = top-left tile. */
export function put(kind: Exclude<FurnitureKind, 'rug'>, tx: number, ty: number, variant?: number): FurnitureDef {
  const [w, h] = FOOTPRINT[kind];
  return variant === undefined ? { kind, tx, ty, w, h } : { kind, tx, ty, w, h, variant };
}
export const rug = (tx: number, ty: number, w: number, h: number, variant = 0): FurnitureDef => ({ kind: 'rug', tx, ty, w, h, variant });

export const awake = (breed: BreedId, tx: number, ty: number): DogDef => ({ breed, tx, ty });
export const asleep = (breed: BreedId, tx: number, ty: number): DogDef => ({ breed, tx, ty, asleep: true });
/** Walks between the waypoints in a loop, starting towards the first one. */
export const patrol = (breed: BreedId, tx: number, ty: number, ...way: Array<[number, number]>): DogDef => ({ breed, tx, ty, patrol: way });

export const item = (kind: PickupKind, tx: number, ty: number): PickupDef => ({ kind, tx, ty });
