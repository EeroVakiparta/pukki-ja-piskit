#!/usr/bin/env node
// Generates every sound of the game with ElevenLabs, post-processes it with ffmpeg and
// writes public/audio/** plus the typed list src/audio/manifest.ts.
//
//   node tools/gen-audio.mjs                 make what is missing
//   node tools/gen-audio.mjs --only=bark_small[,yap_yorkie_2]   only these ids or files
//   node tools/gen-audio.mjs --lang=fi       only that language (en, fi, de, ja, vi)
//   node tools/gen-audio.mjs --only=x --force   new take from ElevenLabs (costs credits)
//   node tools/gen-audio.mjs --reprocess     redo post-processing from the raw cache (free)
//   node tools/gen-audio.mjs --check         only print stats of the finished files
//
// Raw downloads are kept in tools/.audio-cache (gitignored). Key: ELEVENLABS_API_KEY in .env.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'tools/.audio-cache');
const OUT = path.join(ROOT, 'public/audio');
const API = 'https://api.elevenlabs.io';
const SR = 44100;
/** Wrapped audio around a loop, so mp3 encoder delay never lands on the loop points. */
const LOOP_PAD = 0.12;

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const onlyLang = args.find((a) => a.startsWith('--lang='))?.slice(7);
const { settings, files } = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/audio-manifest.json'), 'utf8'));
const wanted = (e) => (!onlyLang || e.lang === onlyLang)
  && (!only || only.includes(e.id) || only.includes(e.file) || only.includes(path.basename(e.file)));

let credits = 0;

function apiKey() {
  let k = process.env.ELEVENLABS_API_KEY;
  if (!k) k = fs.readFileSync(path.join(ROOT, '.env'), 'utf8').match(/^ELEVENLABS_API_KEY=(.*)$/m)?.[1];
  k = k?.trim().replace(/^["']|["']$/g, '');
  if (!k) throw new Error('ELEVENLABS_API_KEY is missing (.env)');
  return k;
}

/** `e.layers`: Santa's voice mixed over an effect. Each layer is its own cached
 *  download, or repeats another entry's download when it has a `source`. */
const layerRaw = (e, i) => path.join(CACHE, `${e.layers[i].source ?? `${e.file}__layer${i + 1}`}.mp3`);

async function post(url, body) {
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(API + url, {
        method: 'POST',
        headers: { 'xi-api-key': apiKey(), 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch (err) {
      if (attempt >= 4) throw err;
    }
    if (res?.ok) {
      const cost = Number(res.headers.get('character-cost') ?? NaN);
      if (Number.isFinite(cost)) credits += cost;
      return { data: Buffer.from(await res.arrayBuffer()), cost };
    }
    if (res && res.status !== 429 && res.status < 500) {
      throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 400)}`);
    }
    if (attempt >= 4) throw new Error(`HTTP ${res?.status} after ${attempt + 1} tries`);
    const wait = Number(res?.headers.get('retry-after')) * 1000 || 2000 * 2 ** attempt;
    console.log(`  ... retry in ${Math.round(wait / 1000)} s (${res?.status ?? 'network'})`);
    await new Promise((r) => setTimeout(r, wait));
  }
}

function generate(e) {
  if (e.type === 'voice') {
    const v = { ...settings.voice, ...(e.voice ? settings.voices[e.voice] : {}) };
    return post(`/v1/text-to-speech/${v.voiceId}?output_format=mp3_44100_128`, {
      text: e.text,
      model_id: e.model ?? settings.modelByLang[e.lang] ?? v.model,
      ...(e.lang && e.lang !== 'en' ? { language_code: e.lang } : {}),
      voice_settings: { stability: e.stability ?? v.stability, similarity_boost: v.similarity, use_speaker_boost: true },
    });
  }
  if (e.type === 'music' || e.generator === 'music') {
    return post('/v1/music', {
      prompt: e.prompt,
      music_length_ms: Math.round(e.duration * 1000),
      model_id: settings.musicModel,
      force_instrumental: true,
    });
  }
  return post('/v1/sound-generation?output_format=mp3_44100_128', {
    text: e.prompt,
    duration_seconds: e.duration,
    ...(e.loop ? { loop: true } : {}),
    prompt_influence: e.influence,
    model_id: settings.sfxModel,
  });
}

// ------------------------------------------------------------- ffmpeg ----

function ff(argv, input) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', ...argv].filter((a) => input === undefined || a !== '-nostdin'), {
    input, maxBuffer: 1 << 30,
  });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr?.toString().slice(-400)}`);
  return r;
}
const toBuf = (f) => Buffer.from(f.buffer, f.byteOffset, f.byteLength);

/** Decode to interleaved float samples. */
function decode(file, ch, { lowCut = 0, pitch = 1, bass = 0 } = {}) {
  const af = [`aresample=${SR}`];
  if (pitch !== 1) af.push(`asetrate=${Math.round(SR * pitch)}`);
  if (lowCut) af.push(`highpass=f=${lowCut}`, `highpass=f=${lowCut}`);
  if (bass) af.push(`bass=g=${bass}:f=200`);
  const { stdout } = ff(['-v', 'error', '-i', file, '-af', af.join(','), '-ac', String(ch), '-ar', String(SR), '-f', 'f32le', '-']);
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
}

/** Integrated loudness. Short clips are tiled to 3 s so the meter has enough to measure. */
function lufs(pcm, ch) {
  const min = SR * 3 * ch;
  let x = pcm;
  if (x.length < min) {
    x = new Float32Array(Math.ceil(min / pcm.length) * pcm.length);
    for (let i = 0; i < x.length; i += pcm.length) x.set(pcm, i);
  }
  const { stderr } = ff(['-f', 'f32le', '-ar', String(SR), '-ac', String(ch), '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], toBuf(x));
  return Number([...stderr.toString().matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1] ?? -70);
}
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const peakOf = (p) => { let m = 0; for (const v of p) { const a = Math.abs(v); if (a > m) m = a; } return m; };

function encode(pcm, ch, gainDb, bitrate, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  ff(['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', String(ch), '-i', '-',
    '-af', `volume=${gainDb.toFixed(2)}dB,alimiter=limit=0.84:attack=2:release=40:level=false:latency=true`,
    '-ar', String(SR), '-c:a', 'libmp3lame', '-b:a', bitrate, '-map_metadata', '-1', dest], toBuf(pcm));
}

// ------------------------------------------------- one-shot processing ----

/** Trim silence, optionally keep only the first `events` hits, cap the length, fade the edges. */
function trimShot(pcm, e) {
  const hop = Math.round(SR * 0.005);
  const env = [];
  for (let i = 0; i + hop <= pcm.length; i += hop) {
    let s = 0;
    for (let j = 0; j < hop; j++) s += pcm[i + j] ** 2;
    env.push(Math.sqrt(s / hop));
  }
  const top = Math.max(...env);
  const on = top * 0.03; // -30 dB
  let a = env.findIndex((v) => v > on);
  let b = env.length;
  while (b > a && env[b - 1] < top * 0.012) b--;
  if (e.events) {
    // A hit ends when the level stays under -26 dB for 40 ms (or a new one starts after a dip).
    const hits = [];
    let quiet = 0;
    let cur = null;
    for (let i = a; i < b; i++) {
      if (env[i] > top * 0.12) { cur ??= { a: i, b: i, e: 0 }; quiet = 0; }
      if (!cur) continue;
      cur.b = i + 1;
      cur.e += env[i] ** 2;
      if (env[i] < top * 0.05 && ++quiet >= 8) { hits.push(cur); cur = null; quiet = 0; }
    }
    if (cur) hits.push(cur);
    // One hit wanted: take the strongest, since the first is often cut off at its start.
    const first = e.events === 1 ? hits.indexOf(hits.reduce((x, y) => (y.e > x.e ? y : x))) : 0;
    const last = hits[Math.min(hits.length, first + e.events) - 1];
    const floor = first > 0 ? hits[first - 1].b : a;
    a = hits[first].a;
    while (a > floor && env[a - 1] > on) a--;
    b = last.b;
  }
  a = Math.max(0, a - 1);
  let len = (b - a) * hop;
  let capped = false;
  if (e.maxLen && len > e.maxLen * SR) { len = Math.round(e.maxLen * SR); capped = true; }
  const out = pcm.slice(a * hop, a * hop + len);
  const fi = Math.min(out.length, Math.round(SR * 0.003));
  const fo = Math.min(out.length, Math.round(SR * (capped ? 0.12 : 0.03)));
  for (let i = 0; i < fi; i++) out[i] *= i / fi;
  for (let i = 0; i < fo; i++) out[out.length - 1 - i] *= i / fo;
  return out;
}

/** Put a layer on top, both levelled first; `at` in seconds, `gain` in dB against the base. */
function mix(base, layer, { at = 0, gain = 0 }) {
  const lin = (d) => 10 ** (d / 20);
  const gb = lin(-20 - lufs(base, 1));
  const gl = lin(-20 - lufs(layer, 1) + gain);
  const off = Math.round(at * SR);
  const out = new Float32Array(Math.max(base.length, off + layer.length));
  base.forEach((v, i) => { out[i] = v * gb; });
  layer.forEach((v, i) => { out[off + i] += v * gl; });
  return out;
}

// ----------------------------------------------------- loop processing ----

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    for (let k = 0; k < len / 2; k++) {
      const ang = (-2 * Math.PI * k) / len;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      for (let i = k; i < n; i += len) {
        const j = i + len / 2;
        const xr = re[j] * c - im[j] * s;
        const xi = re[j] * s + im[j] * c;
        re[j] = re[i] - xr; im[j] = im[i] - xi; re[i] += xr; im[i] += xi;
      }
    }
  }
}

/** Find a and b (samples) where the music around b sounds most like the music around a, so
 *  jumping from b back to a lands on the same beat of the same phrase. */
function findLoop(mono, minFrac) {
  const hop = 1024;
  const N = 4096;
  const T = Math.floor((mono.length - N) / hop);
  const BANDS = 60; // semitones from 110 Hz up: harmony and rhythm in one feature
  const feat = [];
  const level = [];
  for (let t = 0; t < T; t++) {
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    let e = 0;
    for (let i = 0; i < N; i++) { const s = mono[t * hop + i]; e += s * s; re[i] = s * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); }
    level.push(Math.sqrt(e / N));
    fft(re, im);
    const f = new Float64Array(BANDS);
    for (let k = 8; k < N / 2; k++) {
      const st = Math.round(12 * Math.log2((k * SR) / N / 110));
      if (st >= 0 && st < BANDS) f[st] += Math.hypot(re[k], im[k]);
    }
    let m = 0;
    for (let i = 0; i < BANDS; i++) { f[i] = Math.log1p(f[i]); m += f[i] / BANDS; }
    let nrm = 0;
    for (let i = 0; i < BANDS; i++) { f[i] -= m; nrm += f[i] ** 2; }
    nrm = Math.sqrt(nrm) || 1;
    for (let i = 0; i < BANDS; i++) f[i] /= nrm;
    feat.push(f);
  }
  const fps = SR / hop;
  // Drop a fade-out / final ring: the last second that is within 7 dB of the median level.
  const sec = Math.round(fps);
  const avg = (t) => { let s = 0; for (let i = t; i < t + sec; i++) s += level[i]; return s / sec; };
  const med = [...level].sort((x, y) => x - y)[T >> 1];
  let end = T - sec;
  while (end > T / 2 && avg(end) < med * 0.45) end--;
  let start = 0;
  while (start < T / 4 && avg(start) < med * 0.45) start++;
  end = Math.min(T - 1, end + sec - 1);
  const half = Math.round(fps * 2); // compare 4 s windows
  const aMin = start + half;
  const aMax = start + Math.round(fps * 16);
  let best = { s: -1 };
  for (let lag = Math.round((end - start) * minFrac); lag <= end - aMin - half; lag++) {
    let sum = 0;
    const d = [];
    for (let t = aMin - half; t < Math.min(aMax + half, end - lag); t++) {
      const f = feat[t];
      const g = feat[t + lag];
      let c = 0;
      for (let i = 0; i < BANDS; i++) c += f[i] * g[i];
      d.push(c);
      sum += c;
      if (d.length > 2 * half) sum -= d[d.length - 1 - 2 * half];
      if (d.length >= 2 * half) {
        const s = sum / (2 * half) + 0.02 * (lag / (end - start));
        if (s > best.s) best = { s, a: t + 1 - half, lag };
      }
    }
  }
  // Fine alignment of the waveforms, +-30 ms.
  const a = best.a * hop;
  const W = Math.round(SR * 0.5);
  let fine = { c: -Infinity, o: 0 };
  for (let o = -1323; o <= 1323; o += 3) {
    const b = a + best.lag * hop + o;
    if (b + W / 2 >= mono.length) break;
    let c = 0;
    for (let i = -W / 2; i < W / 2; i += 5) c += mono[a + i | 0] * mono[b + i | 0];
    if (c > fine.c) fine = { c, o };
  }
  return { a, b: a + best.lag * hop + fine.o, score: best.s };
}

function makeLoop(st, e) {
  const n = st.length / 2;
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) mono[i] = (st[2 * i] + st[2 * i + 1]) / 2;
  const { a, b, score } = findLoop(mono, e.minLoop ?? 0.8);
  const L = b - a;
  const X = Math.round(SR * 0.3);
  const loop = st.slice(2 * a, 2 * b);
  // The last 0.3 s melts into the music that led up to a, so end -> start is continuous.
  for (let i = 0; i < X; i++) {
    const p = (i / X) * Math.PI / 2;
    for (let c = 0; c < 2; c++) {
      const k = 2 * (L - X + i) + c;
      loop[k] = loop[k] * Math.cos(p) + st[2 * (a - X + i) + c] * Math.sin(p);
    }
  }
  const P = Math.round(SR * LOOP_PAD);
  const out = new Float32Array(2 * (L + 2 * P));
  for (let i = 0; i < L + 2 * P; i++) {
    const j = (((i - P) % L) + L) % L;
    out[2 * i] = loop[2 * j];
    out[2 * i + 1] = loop[2 * j + 1];
  }
  return { out, loopStart: LOOP_PAD, loopEnd: LOOP_PAD + L / SR, score };
}

// --------------------------------------------------------------- main ----

const metaFile = path.join(CACHE, 'loops.json');
const loops = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};

function processFile(e, raw, dest) {
  const target = e.lufs ?? settings.lufs[e.type];
  if (e.type === 'music') {
    const st = decode(raw, 2, { bass: e.bass });
    const { out, loopStart, loopEnd, score } = makeLoop(st, e);
    loops[e.id] = { loopStart: +loopStart.toFixed(5), loopEnd: +loopEnd.toFixed(5) };
    fs.writeFileSync(metaFile, JSON.stringify(loops, null, 1));
    encode(out, 2, target - lufs(out, 2), e.bitrate ?? settings.bitrate.music, dest);
    return `loop ${(loopEnd - loopStart).toFixed(1)} s, match ${score.toFixed(2)}`;
  }
  // Phone speakers cannot play rumble; cutting it leaves the loudness for what is heard.
  const pcm = decode(raw, 1, { lowCut: 90, pitch: e.pitch });
  if (peakOf(pcm) < 0.01) throw new Error('silent take');
  let shot = trimShot(pcm, e);
  (e.layers ?? []).forEach((l, i) => { shot = mix(shot, trimShot(decode(layerRaw(e, i), 1, { lowCut: 90 }), l), l); });
  if (e.fade) {
    // Long equal-power edges: repeats started `fade` seconds early melt into each other.
    const n = Math.round(e.fade * SR);
    for (let i = 0; i < n; i++) { const g = Math.sin((i / n) * Math.PI / 2); shot[i] *= g; shot[shot.length - 1 - i] *= g; }
  }
  // Very spiky sounds may not reach the target: never push the limiter more than 6 dB.
  const gain = Math.min(target - lufs(shot, 1), -1.5 - db(peakOf(shot)) + 6);
  encode(shot, 1, gain, e.bitrate ?? settings.bitrate.mono, dest);
  return '';
}

/** Share of the energy above about 250 Hz: what a phone speaker can actually play. */
function audible(pcm) {
  const k = Math.exp((-2 * Math.PI * 250) / SR);
  let lp = 0;
  let hi = 0;
  let all = 1e-12;
  for (const v of pcm) { lp = v + k * (lp - v); hi += (v - lp) ** 2; all += v * v; }
  return hi / all;
}

function stats(e) {
  const dest = path.join(OUT, `${e.file}.mp3`);
  if (!fs.existsSync(dest)) return null;
  const ch = e.type === 'music' ? 2 : 1;
  const pcm = decode(dest, ch);
  return { hi: audible(pcm), kb: fs.statSync(dest).size / 1024, dur: pcm.length / ch / SR, peak: db(peakOf(pcm)), lufs: lufs(pcm, ch) };
}

/** Written from the files that exist, so the runtime never guesses a name. */
function writeTs() {
  const sfx = {};
  const music = {};
  for (const e of files) {
    if (!fs.existsSync(path.join(OUT, `${e.file}.mp3`))) continue;
    const url = `/audio/${e.file}.mp3`;
    if (e.type === 'music') music[e.id] = { url, ...(loops[e.id] ?? {}) };
    else {
      const s = (sfx[e.id] ??= { volume: e.volume ?? 1, pitchVar: e.pitchVar ?? 0, takes: [] });
      s.takes.push({ url, ...(e.variant ? { variant: e.variant } : {}), ...(e.group ? { group: e.group } : e.lang ? { lang: e.lang } : {}) });
    }
  }
  const body = (o) => Object.entries(o).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n');
  fs.writeFileSync(path.join(ROOT, 'src/audio/manifest.ts'), `// GENERATED by tools/gen-audio.mjs from tools/audio-manifest.json. Do not edit by hand.
import type { MusicId, SfxId } from '../types';

export type Lang = 'en' | 'fi' | 'de' | 'ja' | 'vi';
/** A take without \`lang\` has no words and is shared by every country.
 *  \`group: 'bonus'\` belongs to the bonus houses and is loaded only for them. */
export interface SfxTake { url: string; variant?: string; lang?: Lang; group?: 'bonus' }
export interface SfxEntry { volume: number; pitchVar: number; takes: SfxTake[] }
export interface MusicEntry { url: string; loopStart?: number; loopEnd?: number }

export const SFX: Partial<Record<SfxId, SfxEntry>> = {
${body(sfx)}
};

export const MUSIC: Partial<Record<MusicId, MusicEntry>> = {
${body(music)}
};
`);
}

const failed = [];
let made = 0;
if (!flag('check')) {
  for (const e of files.filter(wanted)) {
    const dest = path.join(OUT, `${e.file}.mp3`);
    const raw = path.join(CACHE, `${e.source ?? e.file}.mp3`); // source: cut from another entry's download
    if (fs.existsSync(dest) && !flag('force') && !flag('reprocess')) continue;
    try {
      let cost = '';
      if ((flag('force') && !e.source) || !fs.existsSync(raw)) {
        const r = await generate(e);
        fs.mkdirSync(path.dirname(raw), { recursive: true });
        fs.writeFileSync(raw, r.data);
        cost = `${r.cost} credits`;
      }
      for (const [i, l] of (e.layers ?? []).entries()) {
        if (l.source || (!flag('force') && fs.existsSync(layerRaw(e, i)))) continue;
        const r = await generate({ type: 'voice', ...l });
        fs.writeFileSync(layerRaw(e, i), r.data);
        cost += ` + ${r.cost}`;
      }
      const note = processFile(e, raw, dest);
      made++;
      console.log(`ok   ${e.file} ${cost} ${note}`);
    } catch (err) {
      failed.push(e.file);
      console.log(`FAIL ${e.file}: ${err.message}`);
      if (/HTTP 40[13]/.test(err.message)) break;
    }
  }
  writeTs();
}

let kb = 0;
let missing = 0;
console.log('\nfile                              KB    sec   peak   LUFS >250Hz%');
for (const e of files) {
  const s = stats(e);
  if (!s) { missing++; if (wanted(e)) console.log(`${e.file}  MISSING`); continue; }
  kb += s.kb;
  if (wanted(e)) {
    const bad = s.hi < 0.2 || s.lufs < -40 || s.peak > -0.1 || s.dur < 0.06 || (e.type === 'music' && s.dur < e.duration * 0.5);
    console.log(`${e.file.padEnd(28)} ${s.kb.toFixed(0).padStart(6)} ${s.dur.toFixed(2).padStart(6)} ${s.peak.toFixed(1).padStart(6)} ${s.lufs.toFixed(1).padStart(6)} ${(s.hi * 100).toFixed(0).padStart(5)}${bad ? '  <-- CHECK' : ''}`);
  }
}
console.log(`\n${made} made, ${failed.length} failed, ${missing} missing, total ${(kb / 1024).toFixed(2)} MB, credits this run (from response headers): ${credits}`);
if (failed.length) process.exitCode = 1;
