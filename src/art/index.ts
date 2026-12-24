// PLACEHOLDER art (coloured blobs) so the engine can run before the real art
// lands. The art agent replaces this whole file.
import { TILE, type ArtApi, type LevelDef } from '../types';

const DOG_SIZE: Record<string, number> = {
  yorkie: 12, chihuahua: 11, shiba: 18, spitz: 18, lapphund: 20, bulldog: 20,
  labrador: 24, akita: 26, ridgeback: 24, bernese: 32, stbernard: 34,
};

export const art: ArtApi = {
  drawSanta(ctx, p) {
    ctx.save();
    ctx.translate(0, -p.z);
    if (p.invulnerable && Math.floor(p.animT * 12) % 2) ctx.globalAlpha = 0.4;
    ctx.fillStyle = p.wearing.coat ? '#c62828' : '#f5f5f5';
    ctx.beginPath(); ctx.ellipse(0, -34, 24, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffccaa';
    ctx.beginPath(); ctx.arc(0, -76, 16, 0, Math.PI * 2); ctx.fill();
    if (p.wearing.beard) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -66, 13, 0, Math.PI); ctx.fill(); }
    if (p.wearing.hat) { ctx.fillStyle = '#c62828'; ctx.beginPath(); ctx.arc(0, -84, 15, Math.PI, 0); ctx.fill(); }
    if (p.sack) { ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.arc(-18 * p.facing, -50, 16, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  },
  drawDog(ctx, p) {
    const s = DOG_SIZE[p.breed] ?? 18;
    ctx.save();
    ctx.translate(0, -p.z);
    ctx.fillStyle = p.anim === 'sleep' ? '#8a7a6a' : '#a0703c';
    ctx.beginPath(); ctx.ellipse(0, -s * 0.6, s, s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.8 * p.facing, -s, s * 0.5, 0, Math.PI * 2); ctx.fill();
    if (p.bubble) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.bubble === 'alert' ? '!' : p.bubble === 'sleep' ? 'z' : '?', 0, -s * 2 - 6);
    }
    ctx.restore();
  },
  drawShadow(ctx, r, z) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.08, 0.3 - z * 0.004);
    ctx.fillStyle = '#000';
    const k = Math.max(0.5, 1 - z * 0.006);
    ctx.beginPath(); ctx.ellipse(0, 0, r * k, r * 0.45 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  renderFloor(level: LevelDef, scale: number) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(level.grid[0].length * TILE * scale);
    c.height = Math.ceil(level.grid.length * TILE * scale);
    const ctx = c.getContext('2d')!;
    ctx.scale(scale, scale);
    level.grid.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        const ch = row[tx];
        if (ch === ' ') continue;
        ctx.fillStyle = ch === '#' ? '#3b2a22' : ch === ',' ? '#7a4b55' : ch === '_' ? '#9aa7ad' : (tx + ty) % 2 ? '#b98a5a' : '#b08152';
        ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
      }
    });
    for (const f of level.furniture) if (f.kind === 'rug') {
      ctx.fillStyle = '#7b2d3a'; ctx.fillRect(f.tx * TILE + 6, f.ty * TILE + 6, f.w * TILE - 12, f.h * TILE - 12);
    }
    return c;
  },
  drawFurniture(ctx, f, _country, t) {
    if (f.kind === 'rug') return;
    const w = f.w * TILE, h = f.h * TILE;
    ctx.save();
    ctx.fillStyle = f.kind === 'tree' ? '#1b5e20' : f.kind === 'fireplace' ? '#6d4c41' : '#5d4037';
    ctx.fillRect(4, -20, w - 8, h + 16);
    if (f.kind === 'fireplace') { ctx.fillStyle = `rgba(255,${140 + Math.sin(t * 9) * 40},0,1)`; ctx.fillRect(w / 2 - 20, h - 34, 40, 30); }
    ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif'; ctx.fillText(f.kind, 8, h / 2);
    ctx.restore();
  },
  drawWall(ctx, _country, _tx, _ty, n) {
    if (n.s) return;
    ctx.fillStyle = '#5a4137';
    ctx.fillRect(0, -TILE * 0.6, TILE, TILE * 0.6);
  },
  drawPickup(ctx, kind, t) {
    ctx.save();
    ctx.translate(0, -8 - Math.sin(t * 4) * 3);
    ctx.fillStyle = kind === 'cookie' ? '#d7a15f' : '#e53935';
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  drawGift(ctx, variant) {
    ctx.fillStyle = ['#e53935', '#43a047', '#1e88e5', '#fdd835'][variant % 4];
    ctx.fillRect(-11, -20, 22, 20);
  },
  drawClothing(ctx, _id, rot) {
    ctx.save(); ctx.rotate(rot); ctx.fillStyle = '#c62828'; ctx.fillRect(-10, -6, 20, 12); ctx.restore();
  },
  drawScene(ctx, scene, w, h) {
    ctx.fillStyle = '#12203a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(scene === 'title' ? 'Pukki ja Piskit' : scene, w / 2, h * 0.3);
  },
  drawClothingIcon(ctx, id, worn, size) {
    ctx.save();
    ctx.globalAlpha = worn ? 1 : 0.3;
    ctx.fillStyle = '#c62828'; ctx.fillRect(2, 2, size - 4, size - 4);
    ctx.fillStyle = '#fff'; ctx.font = `${size * 0.4}px sans-serif`; ctx.textAlign = 'center';
    ctx.fillText(id[0].toUpperCase(), size / 2, size * 0.65);
    ctx.restore();
  },
  drawCountryBadge(ctx, _country, size) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2); ctx.fill();
  },
  ambience() {
    return { darkness: 'rgba(12,18,48,0.55)', lightWarm: 'rgba(255,190,110,0.9)', accent: '#ffd27a' };
  },
};
