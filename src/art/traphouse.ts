// The people of the Trap House, all our own designs: two burglars the traps have already dealt with (a long thin one
// with a moustache, a short round one), out cold on the floor with stars over their heads, and the kid of the house in
// his pyjamas, who hides and then screams with both hands on his cheeks. Drawn in world units, like the traps.
import { OUT } from './palette';
import { type Ctx, clamp, dark, dot, ell, fs, light, limb, line, rr, smooth, star } from './helpers';

const SKIN = '#f2c29c', SOLE = '#2c2420';

/** A tin of paint on its side with what ran out of it, or the iron that came down the chute. */
function prop(ctx: Ctx, kind: 'paint' | 'iron', x: number, y: number) {
  ctx.save(); ctx.translate(x, y);
  if (kind === 'paint') {
    smooth(ctx, [-4, 2, 6, -5, 20, -4, 29, 1, 24, 8, 10, 10, 0, 8]); ctx.fillStyle = '#6fb6e8'; ctx.fill(); ctx.strokeStyle = dark('#6fb6e8', 0.45); ctx.lineWidth = 1.6; ctx.stroke();
    line(ctx, [8, -1, 16, -2], '#d6eeff', 1.6);
    ctx.rotate(-0.2);
    rr(ctx, -19, -8, 17, 15, 3); fs(ctx, '#c9ced6', 2);
    ell(ctx, -2, -0.5, 3.4, 7.4); fs(ctx, '#6fb6e8', 1.8);
    line(ctx, [-13, -8, -13, 7], '#8f96a3', 1.4); rr(ctx, -17, -4, 8, 7, 1.5); fs(ctx, '#f6f1e6', 1.2);
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-10, -9, 9, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  } else {
    ctx.globalAlpha = 0.25; ell(ctx, 0, 6, 15, 4.5); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.globalAlpha = 1;
    smooth(ctx, [-13, 5, -13, -2, -4, -7, 13, -1, 15, 5]); fs(ctx, '#aeb6c2', 2);
    line(ctx, [-11, 3, 13, 3], '#7c8594', 1.6);
    ctx.strokeStyle = OUT; ctx.lineWidth = 6.4; ctx.beginPath(); ctx.moveTo(-9, -5); ctx.quadraticCurveTo(-2, -19, 8, -5); ctx.stroke();
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-9, -5); ctx.quadraticCurveTo(-2, -19, 8, -5); ctx.stroke();
    line(ctx, [-13, 1, -22, 4, -27, -3], '#3a3f4a', 1.6);
  }
  ctx.restore();
}

/**
 * A burglar flat on his back. Anchor: the middle of the body, on the floor; he lies along x with the head at +x
 * (`flip`: at -x). `tall`: the long one (flat cap, moustache, striped jumper); else the short round one (bald, a bump).
 * What knocked him out lies above him in the picture, away from the wall he lies along.
 */
export function drawBurglar(ctx: Ctx, tall: boolean, flip: boolean, hit: 'paint' | 'iron', t: number): void {
  const L = tall ? 104 : 84, hx = L / 2 - 13, sh = hx - 17, hip = tall ? -8 : -4, feet = -L / 2 + 7, fat = tall ? 0 : 4;
  const top = tall ? '#2f3f5c' : '#5a6b3a', legs = tall ? '#3a3540' : '#4a3a30', breath = Math.sin(t * 1.7 + (tall ? 0 : 2)) * 0.8;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = 0.25; ell(ctx, 0, 7, L / 2 + 5, 12 + fat * 0.5); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.globalAlpha = 1;
  prop(ctx, hit, tall ? sh - 30 : sh - 22, -30 - fat);
  // the arm flung out behind the head, the legs, and the shoes with their soles to the viewer
  limb(ctx, sh, -9 - fat, sh + 9, -27 - fat, 7.5, top, 3); dot(ctx, sh + 10, -29 - fat, 4.6, SKIN); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(sh + 10, -29 - fat, 4.6, 0, 7); ctx.stroke();
  limb(ctx, hip, -4, feet + 5, -7, 9.5, legs, -2); limb(ctx, hip, 4, feet, 5, 9.5, legs, 2);
  for (const [x, y, r] of [[feet + 3, -9, -0.25], [feet - 2, 3, 0.2]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ell(ctx, 0, -3, 5.2, 9); fs(ctx, SOLE, 2); line(ctx, [-2.5, -7, 2.5, -7], '#6a5a52', 1.3); line(ctx, [-3, -2, 3, -2], '#6a5a52', 1.3); ctx.restore(); }
  // the body, rising and falling a little: he breathes
  rr(ctx, hip - 4, -12 - fat - breath, sh - hip + 12, 23 + fat * 2 + breath, 10); fs(ctx, top, 2.4);
  if (tall) { ctx.save(); rr(ctx, hip - 4, -12 - breath, sh - hip + 12, 23 + breath, 10); ctx.clip(); for (let x = hip + 4; x < sh + 8; x += 11) { ctx.fillStyle = '#e9e4d6'; ctx.fillRect(x, -14, 4.5, 28); } ctx.restore(); rr(ctx, hip - 4, -12 - breath, sh - hip + 12, 23 + breath, 10); fs(ctx, null, 2.4); }
  else { line(ctx, [sh - 4, -14 - breath, sh - 14, 8], dark(top, 0.3), 2); dot(ctx, hip + 6, -1, 2, '#e8c04a'); dot(ctx, hip + 16, -2, 2, '#e8c04a'); }
  limb(ctx, sh - 2, 8 + fat, hip + 6, 15 + fat, 7.5, top, -2); dot(ctx, hip + 4, 16 + fat, 4.4, SKIN); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(hip + 4, 16 + fat, 4.4, 0, 7); ctx.stroke();
  // the head: a black mask, eyes gone to crosses, the mouth hanging open
  ell(ctx, hx, -2, 12.5, 12); fs(ctx, SKIN, 2.4);
  rr(ctx, hx - 12, -8.5, 24, 8.5, 4); fs(ctx, '#1f1c22', 1.6);
  for (const ex of [-5, 5]) { line(ctx, [hx + ex - 2.3, -6.4, hx + ex + 2.3, -2.2], '#fff', 1.7); line(ctx, [hx + ex + 2.3, -6.4, hx + ex - 2.3, -2.2], '#fff', 1.7); }
  ell(ctx, hx + 1, 4.6, 3.4, 2.6 + breath * 0.4); fs(ctx, '#6a2a2a', 1.4);
  if (tall) {
    smooth(ctx, [hx - 8, 1.6, hx - 3, -0.6, hx + 1, 1.4, hx + 5, -0.6, hx + 10, 1.6, hx + 5, 3, hx + 1, 2.2, hx - 3, 3]); fs(ctx, '#5a3a22', 1.3);
    // his flat cap has come off
    ctx.save(); ctx.translate(hx + 5, -21); ctx.rotate(0.3); ell(ctx, 0, 0, 11, 6.5); fs(ctx, '#6b5a48', 2); ell(ctx, 7, 3, 6.5, 3.2); fs(ctx, dark('#6b5a48', 0.25), 1.6); ctx.restore();
  } else {
    ell(ctx, hx + 3, -12.5, 5.4, 4.2); fs(ctx, '#f08a7a', 1.6); line(ctx, [hx + 1, -14, hx + 3.4, -15.4], light('#f08a7a', 0.6), 1.3);
    line(ctx, [hx - 12, 4, hx - 13.5, 8], '#8a8a90', 1.3); line(ctx, [hx - 10.5, 6.6, hx - 11.5, 10], '#8a8a90', 1.3);
  }
  // the stars go round
  for (let i = 0; i < 3; i++) { const a = t * 3.4 + (i * Math.PI * 2) / 3 + (tall ? 0 : 1); ctx.save(); star(ctx, hx + Math.cos(a) * 17, -26 + Math.sin(a) * 5.5, 4.4, a); fs(ctx, '#ffd24d', 1.6); ctx.restore(); }
  ctx.restore();
}

/**
 * The kid of the house, in blue pyjamas. Anchor: his feet. `state` 'hide': crouched small, peeking; 'scream': up on his
 * feet, both hands on his cheeks, the mouth as wide as it goes (`st` = seconds into it); 'shock': the same, quieter.
 */
export function drawKid(ctx: Ctx, state: 'hide' | 'scream' | 'shock', st: number, t: number, flip: boolean): void {
  const PJ = '#7fb2e6', HAIR = '#5a3a26', up = state === 'hide' ? 0 : clamp(st / 0.14 + (state === 'shock' ? 1 : 0)), loud = state === 'scream' ? 1 - clamp((st - 1.1) / 0.4) : 0;
  const shake = state === 'hide' ? 0 : Math.sin(t * 46) * (0.6 + loud * 1.2), h = 20 + up * 14, pop = state === 'scream' ? Math.sin(clamp(st / 0.3) * Math.PI) * 7 : 0;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = 0.25; ell(ctx, 0, 3, 13, 4.5); ctx.fillStyle = '#150a1e'; ctx.fill(); ctx.globalAlpha = 1;
  ctx.translate(shake, -pop);
  // legs and slippers
  for (const s of [-1, 1]) { limb(ctx, s * 4.5, -h + 16, s * (5 + up * 1.5), -3, 7, PJ, s * (2 - up * 2)); ell(ctx, s * (6 + up * 1.5), -1.5, 5.4, 3.4); fs(ctx, '#c9453a', 1.7); }
  // the pyjama top, with spots
  rr(ctx, -10, -h - 6, 20, 24, 7); fs(ctx, PJ, 2.3);
  for (const [x, y] of [[-5, -h + 1], [4, -h + 6], [-3, -h + 11], [5, -h - 1]]) dot(ctx, x, y, 1.4, '#f6f1e6');
  line(ctx, [0, -h - 5, 0, -h + 17], dark(PJ, 0.3), 1.3);
  const hy = -h - 16;
  // the head, the hair on end
  ell(ctx, 0, hy, 12, 11.5); fs(ctx, SKIN, 2.3);
  const lift = up * (3 + loud * 3);
  smooth(ctx, [-12.5, hy - 1, -11, hy - 9 - lift * 0.4, -7, hy - 12 - lift, -3, hy - 10.5, 0, hy - 14 - lift, 4, hy - 10.5, 8, hy - 12.5 - lift, 11, hy - 8.5, 12.5, hy - 1, 8, hy - 5.5, 0, hy - 6.5, -8, hy - 5.5]); fs(ctx, HAIR, 2);
  if (state === 'hide') {
    // peeking sideways over his knees
    for (const s of [-1, 1]) { ell(ctx, s * 4.6, hy + 0.5, 3, 3.4); fs(ctx, '#fff', 1.3); dot(ctx, s * 4.6 + 1.4, hy + 1, 1.5, OUT); }
    line(ctx, [-2.4, hy + 6.4, 2.4, hy + 6.4], '#7a3a2e', 1.5);
    for (const s of [-1, 1]) { limb(ctx, s * 9, -h - 1, s * 5, -h + 11, 6, PJ, s * 3); dot(ctx, s * 4.5, -h + 12, 3.6, SKIN); }
  } else {
    // eyes like saucers, brows up, and the mouth
    for (const s of [-1, 1]) { ell(ctx, s * 4.8, hy - 1.5, 3.7, 4.5); fs(ctx, '#fff', 1.4); dot(ctx, s * 4.8, hy - 1.2, 1.3 + (1 - loud) * 0.5, OUT); line(ctx, [s * 2.4, hy - 8.4, s * 7.4, hy - 9.6], HAIR, 1.5); }
    ell(ctx, 0, hy + 6.4, 3.2 + loud * 1.6, 2.6 + loud * 3); fs(ctx, '#5a1a1e', 1.5);
    if (loud > 0.3) { ell(ctx, 0, hy + 8.4, 2.2, 1.4); ctx.fillStyle = '#e8707a'; ctx.fill(); }
    // both hands flat on the cheeks, the elbows out
    for (const s of [-1, 1]) {
      limb(ctx, s * 9.5, -h - 1, s * 12.5, hy + 4, 6, PJ, s * 5);
      ell(ctx, s * 10.4, hy + 3.4, 3.6, 5.4, s * 0.25); fs(ctx, SKIN, 1.7);
      line(ctx, [s * 9.4, hy - 0.6, s * 9.2, hy + 2.6], dark(SKIN, 0.3), 1); line(ctx, [s * 11.2, hy - 0.8, s * 11.2, hy + 2.6], dark(SKIN, 0.3), 1);
    }
    // the scream itself
    if (loud > 0) { ctx.globalAlpha = loud; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.42, r0 = 19 + ((t * 30 + i * 3) % 6), r1 = r0 + 6; line(ctx, [Math.cos(a) * r0, hy - 4 + Math.sin(a) * r0, Math.cos(a) * r1, hy - 4 + Math.sin(a) * r1], '#ffe082', 2.2); } ctx.globalAlpha = 1; }
  }
  ctx.restore();
}
