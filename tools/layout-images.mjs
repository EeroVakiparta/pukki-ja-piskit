// Renders the study floor plans (docs/layouts/*.md) as Finnish estate-agent
// style "pohjakuva" drawings: one HTML page per country in docs/layouts/img/.
// Usage: node tools/layout-images.mjs   (then screenshot the pages)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'docs', 'layouts');
const out = path.join(dir, 'img');
fs.mkdirSync(out, { recursive: true });

const COUNTRIES = [
  ['usa', 'Yhdysvallat'], ['finland', 'Suomi'], ['switzerland', 'Sveitsi'],
  ['japan', 'Japani'], ['vietnam', 'Vietnam'],
];
const M_PER_TILE = 0.85;
const PURE = /^[#.,_~DS ]+$/;
const ANY = /^[#.,_~A-Za-z0-9 ]+$/;

/** Split a code block into its grid columns (pure plan and furnished plan). */
function columns(lines) {
  const rows = lines.filter((l) => l.includes('#'));
  if (rows.length < 6) return [];
  const width = Math.max(...rows.map((l) => l.length));
  const used = Array.from({ length: width }, (_, x) => rows.some((l) => (l[x] ?? ' ') !== ' '));
  // character columns in use, split where 3 or more blank columns separate them
  const spans = [];
  let start = -1, blank = 0;
  for (let x = 0; x <= width; x++) {
    if (x < width && used[x]) { if (start < 0) start = x; blank = 0; }
    else if (start >= 0 && (++blank >= 3 || x === width)) { spans.push([start, x - blank + 1]); start = -1; blank = 0; }
  }
  return spans
    .map(([a, b]) => rows.map((l) => l.slice(a, b).padEnd(b - a, ' ')))
    .filter((c) => c.every((r) => ANY.test(r)) && c.some((r) => r.includes('###')));
}

function parse(md) {
  const lines = md.split(/\r?\n/);
  // sections by "### House N"
  const heads = [];
  lines.forEach((l, i) => { const m = /^### House (\d)\b[:\s]*(.*)$/.exec(l); if (m) heads.push({ n: +m[1], title: m[2], i }); });
  const houses = [];
  for (let n = 1; n <= 5; n++) {
    const hs = heads.filter((h) => h.n === n);
    if (!hs.length) continue;
    const title = hs.map((h) => h.title).sort((a, b) => b.length - a.length)[0];
    let plan = null, furn = null;
    for (const h of hs) {
      const next = heads.find((x) => x.i > h.i) ?? { i: lines.length };
      const end = Math.min(next.i, lines.findIndex((l, i) => i > h.i && /^## /.test(l)) > 0 ? lines.findIndex((l, i) => i > h.i && /^## /.test(l)) : next.i);
      let inb = false, buf = [];
      for (let i = h.i; i < end; i++) {
        if (/^```/.test(lines[i])) {
          if (inb) {
            for (const c of columns(buf)) {
              const pure = c.every((r) => PURE.test(r));
              if (pure && !plan) plan = c;
              else if (!pure && !furn && plan && c.length === plan.length) furn = c;
            }
            buf = [];
          }
          inb = !inb;
        } else if (inb) buf.push(lines[i]);
      }
    }
    if (plan) houses.push({ n, title: title.replace(/[*`]/g, ''), plan, furn });
  }
  return houses;
}

const fi = (x) => x.toFixed(1).replace('.', ',');

function svg(h) {
  const g = h.plan, H = g.length, W = g[0].length, T = 26, pad = 30;
  const at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? ' ' : g[y][x]);
  const fat = (x, y) => (h.furn && h.furn[y] ? h.furn[y][x] ?? ' ' : ' ');
  const isFloor = (c) => '.,_~'.includes(c);
  // rooms: flood fill over floor tiles (doors and stairs separate rooms)
  const room = Array.from({ length: H }, () => Array(W).fill(-1));
  const rooms = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isFloor(at(x, y)) || room[y][x] >= 0) continue;
    const id = rooms.length, cells = [], q = [[x, y]];
    room[y][x] = id;
    while (q.length) {
      const [cx, cy] = q.pop(); cells.push([cx, cy]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (isFloor(at(nx, ny)) && room[ny][nx] < 0) { room[ny][nx] = id; q.push([nx, ny]); }
      }
    }
    rooms.push(cells);
  }
  let s = '';
  const P = (x) => pad + x * T;
  // floor (white) and outside stays paper
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = at(x, y);
    if (c !== ' ' && c !== '#') s += `<rect x="${P(x)}" y="${P(y)}" width="${T + 0.5}" height="${T + 0.5}" fill="#fff"/>`;
  }
  // furniture hints from the furnished grid (thin grey outlines, like plan symbols)
  if (h.furn) {
    const seen = new Set();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = fat(x, y);
      if (!/[A-Za-z]/.test(c) || c === 'D' || (c === 'S' && at(x, y) === 'S') || seen.has(x + ',' + y)) continue;
      if (at(x, y) === '#') continue;
      let w = 1, hh = 1;
      while (fat(x + w, y) === c && !seen.has(x + w + ',' + y)) w++;
      outer: while (true) { for (let i = 0; i < w; i++) if (fat(x + i, y + hh) !== c) break outer; hh++; }
      for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) seen.add(x + i + ',' + (y + j));
      const X = P(x) + 3, Y = P(y) + 3, Wd = w * T - 6, Hd = hh * T - 6;
      if (c === 'T') {
        const cx = X + Wd / 2, cy = Y + Hd / 2, r = Math.min(Wd, Hd) / 2;
        s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e7f2e4" stroke="#2e7d32" stroke-width="1.4"/>`;
        for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}" stroke="#2e7d32" stroke-width="0.8"/>`; }
      } else if (c === 'F' || c === 'E') {
        s += `<rect x="${X}" y="${Y}" width="${Wd}" height="${Hd}" fill="#fde3d6" stroke="#c62828" stroke-width="1.6"/><path d="M${X} ${Y} L${X + Wd} ${Y + Hd} M${X + Wd} ${Y} L${X} ${Y + Hd}" stroke="#c62828" stroke-width="1"/>`;
      } else {
        s += `<rect x="${X}" y="${Y}" width="${Wd}" height="${Hd}" rx="2" fill="none" stroke="#9aa0a6" stroke-width="0.9"/>`;
        if (c === 'B') s += `<rect x="${X + 2}" y="${Y + 2}" width="${Wd - 4}" height="${Math.min(10, Hd / 3)}" rx="2" fill="none" stroke="#9aa0a6" stroke-width="0.8"/>`;
      }
    }
  }
  // stairs
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 'S') {
    const horiz = isFloor(at(x - 1, y)) || isFloor(at(x + 1, y));
    for (let k = 1; k < 5; k++) {
      const o = (k * T) / 5;
      s += horiz ? `<line x1="${P(x) + o}" y1="${P(y) + 2}" x2="${P(x) + o}" y2="${P(y) + T - 2}" stroke="#111" stroke-width="0.9"/>`
                 : `<line x1="${P(x) + 2}" y1="${P(y) + o}" x2="${P(x) + T - 2}" y2="${P(y) + o}" stroke="#111" stroke-width="0.9"/>`;
    }
  }
  // walls: solid black, slightly inset where they face a room so they read as wall thickness
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === '#') {
    const open = (c) => c !== '#' && c !== ' ' ;
    const l = open(at(x - 1, y)) ? 7 : 0, r = open(at(x + 1, y)) ? 7 : 0, u = open(at(x, y - 1)) ? 7 : 0, d = open(at(x, y + 1)) ? 7 : 0;
    s += `<rect x="${P(x) + l - 0.3}" y="${P(y) + u - 0.3}" width="${T - l - r + 0.6}" height="${T - u - d + 0.6}" fill="#111"/>`;
    if (l) s += `<rect x="${P(x)}" y="${P(y)}" width="${l}" height="${T + 0.5}" fill="#fff"/>`;
    if (r) s += `<rect x="${P(x) + T - r}" y="${P(y)}" width="${r + 0.5}" height="${T + 0.5}" fill="#fff"/>`;
    if (u) s += `<rect x="${P(x)}" y="${P(y)}" width="${T + 0.5}" height="${u}" fill="#fff"/>`;
    if (d) s += `<rect x="${P(x)}" y="${P(y) + T - d}" width="${T + 0.5}" height="${d + 0.5}" fill="#fff"/>`;
  }
  // doors: leaf + swing arc
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 'D') {
    const X = P(x), Y = P(y);
    const vertical = at(x, y - 1) === '#' || at(x, y + 1) === '#'; // wall runs vertically, passage is left-right
    if (vertical && (at(x - 1, y) !== '#' || at(x + 1, y) !== '#')) {
      const mx = X + T / 2;
      s += `<line x1="${mx}" y1="${Y}" x2="${mx + T * 0.9}" y2="${Y}" stroke="#111" stroke-width="1.3"/><path d="M${mx + T * 0.9} ${Y} A${T * 0.9} ${T * 0.9} 0 0 1 ${mx} ${Y + T * 0.9}" fill="none" stroke="#111" stroke-width="0.7"/>`;
    } else {
      const my = Y + T / 2;
      s += `<line x1="${X}" y1="${my}" x2="${X}" y2="${my + T * 0.9}" stroke="#111" stroke-width="1.3"/><path d="M${X} ${my + T * 0.9} A${T * 0.9} ${T * 0.9} 0 0 0 ${X + T * 0.9} ${my}" fill="none" stroke="#111" stroke-width="0.7"/>`;
    }
  }
  // room labels
  let total = 0, living = 0, bedrooms = 0, hasK = false;
  for (const cells of rooms) {
    const area = cells.length * M_PER_TILE * M_PER_TILE; total += area;
    if (cells.length < 4) continue;
    const has = (ch) => cells.some(([x, y]) => ch.includes(fat(x, y)));
    const floorCh = at(cells[0][0], cells[0][1]);
    let name = '';
    if (has('T')) { name = 'OH'; living++; }
    else if (has('K')) { name = 'K'; hasK = true; }
    else if (has('B')) { name = 'MH'; bedrooms++; }
    else if (has('FE')) name = 'TKH';
    else if (cells.length <= 8) name = floorCh === '_' ? 'WC/KHH' : 'ET';
    else name = floorCh === '~' ? 'PIHA' : 'H';
    if (has('FE') && name !== 'TKH') name += ' + takka';
    // label at the cell nearest the centroid
    const cx = cells.reduce((a, c) => a + c[0], 0) / cells.length, cy = cells.reduce((a, c) => a + c[1], 0) / cells.length;
    const [lx, ly] = cells.reduce((b, c) => (Math.hypot(c[0] - cx, c[1] - cy) < Math.hypot(b[0] - cx, b[1] - cy) ? c : b));
    const tx = P(lx) + T / 2, ty = P(ly) + T / 2;
    const big = cells.length >= 12;
    s += `<g font-family="Arial, Helvetica, sans-serif" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">` +
      `<text x="${tx}" y="${ty - (big ? 1 : -3)}" font-size="${big ? 11 : 9}" font-weight="700" fill="#111">${name}</text>` +
      (big ? `<text x="${tx}" y="${ty + 11}" font-size="9" fill="#333">${fi(area)} m²</text>` : '') + `</g>`;
  }
  const w = W * T + pad * 2, hgt = H * T + pad * 2 + 20;
  // scale bar + north arrow
  const sb = (5 / M_PER_TILE) * T;
  s += `<g font-family="Arial, sans-serif" font-size="9" fill="#111"><line x1="${pad}" y1="${hgt - 14}" x2="${pad + sb}" y2="${hgt - 14}" stroke="#111" stroke-width="2"/><line x1="${pad}" y1="${hgt - 18}" x2="${pad}" y2="${hgt - 10}" stroke="#111"/><line x1="${pad + sb}" y1="${hgt - 18}" x2="${pad + sb}" y2="${hgt - 10}" stroke="#111"/><text x="${pad + sb + 6}" y="${hgt - 11}">5 m</text></g>`;
  const rk = `${Math.max(1, living + bedrooms)}h${hasK ? ' + k' : ''}`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}">${s}</svg>`, total, rk, w };
}

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const [id, nameFi] of COUNTRIES) {
  const houses = parse(fs.readFileSync(path.join(dir, id + '.md'), 'utf8'));
  let body = `<h1>${nameFi} <span>pohjakuvat, talot 1–5</span></h1><div class="row">`;
  for (const h of houses) {
    const r = svg(h);
    body += `<figure><figcaption><b>Talo ${h.n}</b> ${esc(h.title)}<br><i>${r.rk}, n. ${fi(r.total).replace(/,\d$/, '')} m² · ${h.plan[0].length} × ${h.plan.length} ruutua</i></figcaption>${r.svg}</figure>`;
  }
  body += `</div><p class="legend"><span class="k tree"></span> joulukuusi &nbsp; <span class="k fire"></span> Pukin sisäänkäynti (takka, hella, irori, kattoterassi) &nbsp; OH olohuone · K keittiö · MH makuuhuone · ET eteinen · H huone/halli · TKH takkahuone · porrasviivat = portaat</p>`;
  const html = `<!doctype html><meta charset="utf-8"><title>${nameFi}</title><style>
body{margin:0;padding:28px 32px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#111;width:max-content}
h1{font-size:30px;margin:0 0 18px;letter-spacing:.5px}h1 span{font-size:15px;font-weight:400;color:#555;margin-left:10px}
.row{display:flex;gap:26px;align-items:flex-start}
figure{margin:0;background:#fbfaf6;border:1px solid #cfc9bb;padding:12px 12px 6px}
figcaption{font-size:13px;line-height:1.35;max-width:420px;margin-bottom:4px}figcaption i{color:#555;font-style:normal;font-size:12px}
.legend{font-size:12px;color:#333;margin:16px 0 0}.k{display:inline-block;width:12px;height:12px;vertical-align:-2px;border:1.5px solid}
.tree{border-radius:50%;border-color:#2e7d32;background:#e7f2e4}.fire{border-color:#c62828;background:#fde3d6}
</style>${body}`;
  fs.writeFileSync(path.join(out, id + '.html'), html);
  console.log(id, houses.map((h) => `${h.n}:${h.plan[0].length}x${h.plan.length}${h.furn ? '+f' : ''}`).join(' '));
}
