import type { CountryId } from '../types';

/** Warm dark-brown outline used everywhere instead of black. */
export const OUT = '#3a2218';

export const C = {
  red: '#d8392f',
  redD: '#a92a2b',
  redL: '#ee6a55',
  fur: '#fff7e8',
  furD: '#e6d6bf',
  skin: '#f7c9a4',
  skinD: '#e2a582',
  cheek: '#f29480',
  nose: '#ee8f7c',
  belt: '#3b2a26',
  gold: '#f4c551',
  goldD: '#c8932c',
  boot: '#4a332b',
  bootL: '#6a4b3e',
  glove: '#2f7d4a',
  gloveD: '#225c36',
  sack: '#b07a42',
  sackD: '#87582a',
  shirt: '#fbfbf5',
  shirtD: '#dcdccf',
  heart: '#e2504c',
  white: '#fffdf6',
  night: '#131a3a',
};

export interface ClothPal {
  red: string; redD: string; fur: string; furD: string; glove: string; gloveD: string;
  boot: string; bootL: string; belt: string; gold: string; out: string;
}
export const CLOTH: ClothPal = {
  red: C.red, redD: C.redD, fur: C.fur, furD: C.furD, glove: C.glove, gloveD: C.gloveD,
  boot: C.boot, bootL: C.bootL, belt: C.belt, gold: C.gold, out: OUT,
};
export const CLOTH_GHOST: ClothPal = {
  red: '#5d6078', redD: '#4d5068', fur: '#7d8097', furD: '#6d7088', glove: '#5d6078', gloveD: '#4d5068',
  boot: '#4d5068', bootL: '#5d6078', belt: '#4d5068', gold: '#7d8097', out: '#34364a',
};

export interface CountryPal {
  wood: string; woodD: string; carpet: string; carpetD: string; tile: string; tileB: string;
  tatami: string; tatamiEdge: string; stone: string; stoneD: string;
  wall: string; wall2: string; wainscot: string; wainscotD: string; cap: string; capL: string;
  fabric: string; fabricD: string; cushion: string;
  furn: string; furnD: string; furnL: string;
  rugA: string; rugB: string; rugC: string;
  accent: string; sky: string; sky2: string; snow: boolean;
}

export const COUNTRY: Record<CountryId, CountryPal> = {
  usa: {
    wood: '#c08a55', woodD: '#9c6a3c', carpet: '#8c4a55', carpetD: '#753a47', tile: '#e9e1cf', tileB: '#b9463f',
    tatami: '#c9bf82', tatamiEdge: '#4d5a3c', stone: '#a89c90', stoneD: '#8a7e74',
    wall: '#f0dfb8', wall2: '#dcc594', wainscot: '#7a4a30', wainscotD: '#5d3622', cap: '#4b2d22', capL: '#6a4130',
    fabric: '#3f7a6d', fabricD: '#2e5d54', cushion: '#f0c35a',
    furn: '#8a5330', furnD: '#663a20', furnL: '#a96b40',
    rugA: '#a8323a', rugB: '#f1dfb5', rugC: '#2f6b4f',
    accent: '#ffd27a', sky: '#1b2452', sky2: '#3b3f7d', snow: true,
  },
  finland: {
    wood: '#e2c08a', woodD: '#c39f68', carpet: '#5f7f9c', carpetD: '#4b6883', tile: '#eef1ee', tileB: '#8fb0c4',
    tatami: '#c9bf82', tatamiEdge: '#4d5a3c', stone: '#b9b4ac', stoneD: '#96918a',
    wall: '#edd9aa', wall2: '#d9bf86', wainscot: '#d2ac70', wainscotD: '#b28a52', cap: '#7a5632', capL: '#9a7040',
    fabric: '#35608f', fabricD: '#274a70', cushion: '#f3ead8',
    furn: '#d1a468', furnD: '#a87d46', furnL: '#e6c088',
    rugA: '#2f5f95', rugB: '#f3ead8', rugC: '#c8473d',
    accent: '#bfe6ff', sky: '#0f2148', sky2: '#1f5a6e', snow: true,
  },
  switzerland: {
    wood: '#a8703f', woodD: '#855430', carpet: '#9b3535', carpetD: '#7e2828', tile: '#e8dcc6', tileB: '#8b5a3a',
    tatami: '#c9bf82', tatamiEdge: '#4d5a3c', stone: '#9a9aa0', stoneD: '#7b7b84',
    wall: '#b98152', wall2: '#9c683e', wainscot: '#6f4326', wainscotD: '#55311a', cap: '#3f2518', capL: '#5a3523',
    fabric: '#b3382f', fabricD: '#8c2a25', cushion: '#f7efe0',
    furn: '#74462a', furnD: '#56311c', furnL: '#93603a',
    rugA: '#c23a32', rugB: '#fbf3e3', rugC: '#3b2a26',
    accent: '#ffd9a0', sky: '#15224f', sky2: '#44508c', snow: true,
  },
  japan: {
    wood: '#b8905e', woodD: '#96724a', carpet: '#6a5a8a', carpetD: '#57497a', tile: '#d9d4c6', tileB: '#7f8a8c',
    tatami: '#cfc788', tatamiEdge: '#3f5540', stone: '#8f9496', stoneD: '#72787a',
    wall: '#f4ecd6', wall2: '#e4d8b8', wainscot: '#5a3a28', wainscotD: '#40281b', cap: '#35221a', capL: '#503427',
    fabric: '#3b4f8a', fabricD: '#2c3c6c', cushion: '#d9503f',
    furn: '#5f3d2a', furnD: '#452a1c', furnL: '#7d5238',
    rugA: '#2f3f7a', rugB: '#f1e8d2', rugC: '#c8473d',
    accent: '#ffc9b0', sky: '#1a1c48', sky2: '#4a3a78', snow: true,
  },
  vietnam: {
    wood: '#b9824a', woodD: '#96643a', carpet: '#2f8a7a', carpetD: '#236e61', tile: '#f1e2b8', tileB: '#3f9a8c',
    tatami: '#d6c47a', tatamiEdge: '#8a3a2a', stone: '#b0a48c', stoneD: '#8f846e',
    wall: '#f3cf6a', wall2: '#e3b84c', wainscot: '#3f9a8c', wainscotD: '#2c7a6e', cap: '#7a4a2a', capL: '#9a6238',
    fabric: '#c8473d', fabricD: '#9f342e', cushion: '#f6d04d',
    furn: '#6a3f26', furnD: '#4d2b19', furnL: '#8a5636',
    rugA: '#c8473d', rugB: '#f6d04d', rugC: '#2f8a7a',
    accent: '#ffe08a', sky: '#1c1a4a', sky2: '#5a2f6a', snow: false,
  },
};
