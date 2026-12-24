import type { ClothingId, PickupKind } from '../types';
import { CLOTH, type ClothPal, OUT } from './palette';
import { type Ctx, blit, dot, ell, fs, glow, limb, line, rr, smooth, sparkle, sprite } from './helpers';

/** A clothing piece lying flat, centred on the origin, about 36 units wide. */
export function clothingPiece(ctx: Ctx, id: ClothingId, P: ClothPal = CLOTH) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const o = P.out;
  switch (id) {
    case 'hat':
      smooth(ctx, [-12, 4, -11, -8, 0, -17, 12, -15, 18, -5, 12, -7, 12, 4]); fs(ctx, P.red, 2.6, o);
      line(ctx, [-6, -6, 0, -12], P.redD, 2);
      ell(ctx, 17, -2, 5, 5); fs(ctx, P.fur, 2.2, o);
      limb(ctx, -12, 7, 12, 7, 7.5, P.fur, 1.5, o);
      break;
    case 'beard':
      line(ctx, [-13, -9, -19, -14], o, 1.4); line(ctx, [13, -9, 19, -14], o, 1.4);
      smooth(ctx, [-14, -11, -16, 2, -9, 13, 0, 17, 9, 13, 16, 2, 14, -11, 7, -6, 0, -8, -7, -6]); fs(ctx, P.fur, 2.6, o);
      line(ctx, [-7, 3, -5, 9], P.furD, 1.6); line(ctx, [1, 6, 1, 12], P.furD, 1.6); line(ctx, [8, 3, 6, 8], P.furD, 1.6);
      ell(ctx, 0, -2.5, 3, 2.4); ctx.fillStyle = P.redD; ctx.fill();
      ell(ctx, -5.5, -7, 6.5, 3.4, -0.25); fs(ctx, P.fur, 2, o);
      ell(ctx, 5.5, -7, 6.5, 3.4, 0.25); fs(ctx, P.fur, 2, o);
      break;
    case 'coat':
      limb(ctx, -9, -11, -17, 5, 8.5, P.red, 0, o); limb(ctx, 9, -11, 17, 5, 8.5, P.red, 0, o);
      limb(ctx, -15.5, 2, -17.5, 6, 8.5, P.fur, 0, o, 2); limb(ctx, 15.5, 2, 17.5, 6, 8.5, P.fur, 0, o, 2);
      smooth(ctx, [-10, -15, 10, -15, 12, 0, 14, 14, 0, 16, -14, 14, -12, 0]); fs(ctx, P.red, 2.6, o);
      limb(ctx, 0, -13, 0, 13, 4.5, P.fur, 0, o, 1.8);
      limb(ctx, -12, 14, 12, 14, 5, P.fur, 1.5, o, 2);
      limb(ctx, -11.5, 3, 11.5, 3, 4.2, P.belt, 0, o, 1.6);
      rr(ctx, -4, -1, 8, 8, 2); fs(ctx, P.gold, 1.8, o);
      limb(ctx, -6, -15, 6, -15, 4.5, P.fur, 1.5, o, 2);
      break;
    case 'gloves':
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(s * 9, s * 1.5); ctx.rotate(s * 0.3);
        ell(ctx, 0, -2, 7.5, 9); fs(ctx, P.glove, 2.6, o);
        ell(ctx, s * 7, -1, 3.4, 4.6, s * 0.5); fs(ctx, P.glove, 2.2, o);
        line(ctx, [-3, -5, -1, -8], P.gloveD, 1.6);
        rr(ctx, -7.5, 5, 15, 6.5, 3); fs(ctx, P.fur, 2.2, o);
        ctx.restore();
      }
      break;
    case 'boots':
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(s * 9 - 3, s * 2);
        smooth(ctx, [-5.5, -11, 5.5, -11, 6, 0, 12, 2, 12.5, 9, -5.5, 9]); fs(ctx, P.boot, 2.6, o);
        line(ctx, [-1, 5, 7, 5.5], P.bootL, 1.6);
        rr(ctx, -7, -14.5, 14, 6.5, 3); fs(ctx, P.fur, 2.2, o);
        ctx.restore();
      }
      break;
    case 'trousers':
      smooth(ctx, [-13, -14, 13, -14, 15, 0, 15.5, 13, 3, 14, 0, -1, -3, 14, -15.5, 13, -15, 0]); fs(ctx, P.red, 2.6, o);
      line(ctx, [0, -10, 0, -2], P.redD, 1.8);
      limb(ctx, -12, -14, 12, -14, 3.6, P.redD, 0, o, 1.8);
      limb(ctx, -14, 14, -4.5, 14.5, 4.6, P.fur, 0, o, 2); limb(ctx, 4.5, 14.5, 14, 14, 4.6, P.fur, 0, o, 2);
      break;
  }
}

function clothingSprite(id: ClothingId) {
  return sprite('cl_' + id, -26, -24, 52, 48, (g) => clothingPiece(g, id));
}

export function drawClothing(ctx: Ctx, id: ClothingId, rot: number): void {
  ctx.save();
  ctx.rotate(rot);
  blit(ctx, clothingSprite(id), -26, -24);
  ctx.restore();
}

function cookiePlate(g: Ctx) {
  ell(g, 0, 2, 17, 8); fs(g, '#f4f0e6', 2.4);
  ell(g, 0, 1.5, 11.5, 5); g.strokeStyle = '#d9d2c2'; g.lineWidth = 1.2; g.stroke();
  const cookie = (x: number, y: number, r: number) => {
    ell(g, x, y, r, r * 0.72); fs(g, '#cf9550', 2.2);
    dot(g, x - r * 0.35, y - 1, 1.1, '#5a3220'); dot(g, x + r * 0.3, y + 0.6, 1.1, '#5a3220'); dot(g, x + r * 0.05, y - 2, 1, '#5a3220');
  };
  cookie(-6, 0, 6); cookie(1.5, -3, 6.2);
  // glass of milk
  smooth(g, [7, -16, 16, -16, 15, 0, 8, 0]); fs(g, '#eaf4fa', 2.2);
  rr(g, 8.4, -11.5, 6.4, 10.5, 1.5); g.fillStyle = '#fffdf6'; g.fill();
  line(g, [9.5, -13.5, 9.8, -4], '#ffffff', 1.2);
}

const GIFTS: Array<[string, string, string]> = [
  ['#d8392f', '#f4c551', 'plain'], ['#2f8a5a', '#f6efe0', 'dots'], ['#2f6fb5', '#f4c551', 'stripe'],
  ['#f0c040', '#d8392f', 'plain'], ['#8a4fa8', '#f6efe0', 'dots'], ['#f6efe0', '#d8392f', 'stripe'],
];

function giftBox(g: Ctx, variant: number) {
  const [box, rib, pat] = GIFTS[((variant % GIFTS.length) + GIFTS.length) % GIFTS.length];
  const tall = variant % 3 === 1 ? 4 : 0, wide = variant % 2 ? 2 : 0;
  const w = 11 + wide, h = 15 + tall;
  // front
  rr(g, -w, -h, w * 2, h, 2); fs(g, box, 2.4);
  if (pat === 'dots') for (let i = 0; i < 6; i++) dot(g, -w + 4 + (i % 3) * (w - 3), -h + 5 + Math.floor(i / 3) * 6, 1.3, rib);
  if (pat === 'stripe') for (let i = 0; i < 3; i++) line(g, [-w + 3 + i * 7, -3, -w + 7 + i * 7, -h + 3], 'rgba(255,255,255,0.4)', 2);
  // lid
  rr(g, -w - 1.5, -h - 5, w * 2 + 3, 6.5, 2); fs(g, box, 2.4);
  g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(-w, -h - 4, w * 2, 2);
  // ribbon
  g.fillStyle = rib; g.fillRect(-2.5, -h - 4.5, 5, h + 3.5);
  line(g, [-2.5, -h - 4.5, -2.5, -1], OUT, 1); line(g, [2.5, -h - 4.5, 2.5, -1], OUT, 1);
  // bow
  ell(g, -5, -h - 8, 5, 3.4, 0.4); fs(g, rib, 2);
  ell(g, 5, -h - 8, 5, 3.4, -0.4); fs(g, rib, 2);
  dot(g, 0, -h - 6.5, 2.3, rib); g.strokeStyle = OUT; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -h - 6.5, 2.3, 0, 7); g.stroke();
}

export function drawGift(ctx: Ctx, variant: number): void {
  const v = ((variant % GIFTS.length) + GIFTS.length) % GIFTS.length;
  blit(ctx, sprite('gift' + v, -18, -36, 36, 40, (g) => giftBox(g, v)), -18, -36);
}

export function drawPickup(ctx: Ctx, kind: PickupKind, t: number): void {
  ctx.save();
  const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
  if (kind === 'cookie') {
    glow(ctx, 0, -4, 30, '#ffd98a', 0.55 * pulse);
    blit(ctx, sprite('cookie', -22, -22, 44, 36, cookiePlate), -22, -22);
    const k = (t * 0.8) % 1;
    ctx.globalAlpha = 1 - k;
    sparkle(ctx, -9 + Math.sin(t) * 3, -12 - k * 12, 3.2, '#fff6c8');
  } else {
    const bob = Math.sin(t * 3.2) * 3;
    ctx.globalAlpha = 0.22;
    ell(ctx, 0, 2, 13 - bob * 0.5, 4.5); ctx.fillStyle = '#1a1030'; ctx.fill();
    ctx.globalAlpha = 1;
    glow(ctx, 0, -18 + bob, 36, '#ffe9a8', 0.7 * pulse);
    ctx.translate(0, -18 + bob);
    ctx.rotate(Math.sin(t * 1.6) * 0.12);
    ctx.scale(0.85, 0.85);
    blit(ctx, clothingSprite(kind), -26, -24);
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.7 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(k * Math.PI);
      sparkle(ctx, Math.cos(i * 2.1 + t * 0.5) * 24, Math.sin(i * 2.1 + t * 0.5) * 20, 3.5, '#fff8d0');
    }
  }
  ctx.restore();
}

export function drawShadow(ctx: Ctx, r: number, z: number): void {
  const k = Math.max(0.45, 1 - z * 0.006);
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * Math.max(0.08, 0.3 - z * 0.0035);
  ctx.fillStyle = '#150c26';
  ctx.beginPath(); ctx.ellipse(0, 0, r * k, r * 0.42 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = a;
}
