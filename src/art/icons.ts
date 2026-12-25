import type { ClothingId, CountryId, FlagId } from '../types';
import { CLOTH, CLOTH_GHOST, OUT } from './palette';
import { type Ctx, blit, ell, sprite, star } from './helpers';
import { clothingPiece } from './pickups';

export function drawClothingIcon(ctx: Ctx, id: ClothingId, worn: boolean, size: number): void {
  const spr = sprite(`icon_${id}_${worn ? 1 : 0}`, -26, -24, 52, 48, (g) => {
    if (!worn) g.globalAlpha = 0.7;
    clothingPiece(g, id, worn ? CLOTH : CLOTH_GHOST);
  });
  ctx.save();
  const s = size / 50;
  ctx.translate(size / 2, size / 2 + (id === 'hat' ? size * 0.06 : 0));
  ctx.scale(s, s);
  blit(ctx, spr, -26, -24);
  ctx.restore();
}

function flag(g: Ctx, c: CountryId | FlagId) {
  // drawn in a 64x64 box, clipped to a disc
  const R = 29;
  g.save();
  ell(g, 32, 32, R, R); g.clip();
  switch (c) {
    case 'usa':
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#f6f1e6' : '#c8363a'; g.fillRect(0, 3 + i * 6.6, 64, 6.7); }
      g.fillStyle = '#2f4a8a'; g.fillRect(0, 0, 34, 30);
      g.fillStyle = '#f6f1e6';
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { star(g, 10 + k * 9 + (r % 2) * 3, 9 + r * 8, 2.6); g.fill(); }
      break;
    case 'finland':
      g.fillStyle = '#f8f6ef'; g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#2a4f9a'; g.fillRect(17, 0, 12, 64); g.fillRect(0, 26, 64, 12);
      break;
    case 'switzerland':
      g.fillStyle = '#d2332f'; g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#f8f6ef'; g.fillRect(26, 14, 12, 36); g.fillRect(14, 26, 36, 12);
      break;
    case 'japan':
      g.fillStyle = '#f8f6ef'; g.fillRect(0, 0, 64, 64);
      ell(g, 32, 32, 13, 13); g.fillStyle = '#c8363a'; g.fill();
      break;
    case 'vietnam':
      g.fillStyle = '#d2332f'; g.fillRect(0, 0, 64, 64);
      star(g, 32, 33, 15); g.fillStyle = '#f8d44a'; g.fill();
      break;
    case 'uk':
      g.fillStyle = '#2f4a8a'; g.fillRect(0, 0, 64, 64);
      for (const [w, col] of [[11, '#f8f6ef'], [4.5, '#c8363a']] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke(); }
      g.fillStyle = '#f8f6ef'; g.fillRect(23, 0, 18, 64); g.fillRect(0, 23, 64, 18);
      g.fillStyle = '#c8363a'; g.fillRect(27, 0, 10, 64); g.fillRect(0, 27, 64, 10);
      break;
    case 'scotland':
      g.fillStyle = '#2a5fae'; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = '#f8f6ef'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke();
      break;
    case 'polar':
      // no flag up there: a snowflake on the night sky
      g.fillStyle = '#27477f'; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = '#f6faff'; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3, x = Math.cos(a), y = Math.sin(a);
        g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + x * 20, 32 + y * 20);
        for (const s of [-1, 1]) { g.moveTo(32 + x * 12, 32 + y * 12); g.lineTo(32 + x * 12 + Math.cos(a + s * 0.9) * 7, 32 + y * 12 + Math.sin(a + s * 0.9) * 7); }
        g.stroke();
      }
      break;
  }
  // soft shine
  g.globalAlpha = 0.18; ell(g, 22, 18, 22, 13, -0.5); g.fillStyle = '#ffffff'; g.fill();
  g.restore();
  ell(g, 32, 32, R, R); g.lineWidth = 3.4; g.strokeStyle = OUT; g.stroke();
}

export function drawCountryBadge(ctx: Ctx, country: CountryId | FlagId, size: number): void {
  const spr = sprite('badge_' + country, 0, 0, 64, 64, (g) => flag(g, country));
  ctx.drawImage(spr, 0, 0, size, size);
}
