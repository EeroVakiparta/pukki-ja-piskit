// Storybook-cartoon art for Pukki ja Piskit. Everything is drawn in code on
// Canvas 2D; static pieces are cached to offscreen canvases (see helpers.sprite).
import type { ArtApi, CountryId } from '../types';
import { drawSanta, LATCH } from './santa';
import { drawDog, dogHeight, BREEDS } from './dogs';
import { drawClothing, drawGift, drawPickup, drawShadow } from './pickups';
import { renderFloor } from './floor';
import { drawWall, WALL_H } from './walls';
import { drawFurniture, drawTreeFall } from './furniture';
import { drawScene } from './scenes';
import { drawClothingIcon, drawCountryBadge } from './icons';
import { COUNTRY } from './palette';
import { drawButtonIcon, drawDoor, drawElevator } from './doors';
import { drawMom } from './mom';
import { drawCritter, drawHerder, drawTrap } from './film';
import { drawCreature } from './creatures';

const AMBIENCE: Record<CountryId, { darkness: string; lightWarm: string; accent: string }> = {
  usa: { darkness: 'rgba(14,18,54,0.50)', lightWarm: 'rgba(255,196,120,0.9)', accent: COUNTRY.usa.accent },
  finland: { darkness: 'rgba(8,22,58,0.52)', lightWarm: 'rgba(255,214,150,0.9)', accent: COUNTRY.finland.accent },
  switzerland: { darkness: 'rgba(18,14,48,0.52)', lightWarm: 'rgba(255,186,110,0.9)', accent: COUNTRY.switzerland.accent },
  japan: { darkness: 'rgba(22,14,52,0.50)', lightWarm: 'rgba(255,206,160,0.9)', accent: COUNTRY.japan.accent },
  vietnam: { darkness: 'rgba(30,12,50,0.46)', lightWarm: 'rgba(255,170,110,0.9)', accent: COUNTRY.vietnam.accent },
};

export const art: ArtApi = {
  drawSanta,
  drawDog,
  drawMom,
  drawShadow,
  renderFloor,
  drawDoor,
  drawElevator,
  drawButtonIcon,
  drawFurniture,
  drawWall,
  drawPickup,
  drawTrap,
  drawCritter,
  drawHerder,
  drawCreature,
  drawTreeFall,
  drawGift,
  drawClothing,
  drawScene,
  drawClothingIcon,
  drawCountryBadge,
  ambience: (country) => AMBIENCE[country],
};

/** Extras the engine may use (not part of ArtApi). */
export { LATCH, WALL_H, dogHeight, BREEDS };
