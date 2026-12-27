# Pukki ja Piskit (2D)

Mobile browser game: Santa drops into real-life house plans, puts gifts under the tree and
dodges the household dogs, who rip his clothes off piece by piece. A run is 15 houses: 11 normal ones
(2, 2, 2, 3, 2 from the USA, Finland, Switzerland, Japan and Vietnam, a pool of 25) and a special
house as house 3, 6, 9 and 15, some of them a detour (London, the far north); the dev menu opens
any house. Read `docs/DESIGN.md` first (rules, feel targets,
ownership; later rounds override earlier ones), then `src/types.ts`.

## Stack and commands
Vite + TypeScript, Canvas 2D, Web Audio. One runtime dependency, `@vercel/blob`, used only by
the high-score function. No `vercel.json`, no test suite.

- `npm run dev`: port **5199** (`vite.config.ts`; Vite takes the next one if it is busy)
- `npm run typecheck` · `npm run build` (typecheck, then `dist/`) · `npm run preview`
- `node src/levels/validate-cli.mjs`: checks every house, exit code 1 on errors (warnings are normal)
- `npm run audio`: makes missing sounds; `npm run audio -- --check` only prints stats

## Code map

| Path | What |
|---|---|
| `src/types.ts` | **The contract**: `LevelDef`, `ArtApi`, `AudioApi`, ids and poses |
| `src/main.ts`, `src/dev.ts` | start-up and URL flags; dev menu |
| `src/game/**` | engine: `world.ts` (one house), `game.ts` (flow), `run.ts` (which houses), `dogs.ts`, `santa.ts`, `render.ts`, `screens.ts`, `hud.ts`; **all feel numbers in `config.ts`** |
| `src/game/special.ts` | registry of houses with their own rules (one module each: `traps`, `critters`, `herders`, `outpost`, `puppies`, `scissors`, `ghosts`, `hotel`, `cat`) |
| `src/art/**` | all graphics, drawn in code; exports `art` |
| `src/audio/**`, `public/audio/**` | playback; exports `audio`. `src/audio/manifest.ts` is generated: do not edit |
| `src/levels/**` | houses, one file per country, plus `diehard.ts`, `bonus.ts`, `demo.ts`, and the validator |
| `api/scores.ts` | high-score function |
| `tools/**` | audio generator, floor-plan drawings, ad-hoc playtest scripts (fixed local paths and ports) |

Stay inside the area you were given. Change `src/types.ts` only on purpose, and then update
engine, art and audio together. Houses come from real listings (`docs/layouts/real/`): do not
invent floor plans.

## Debug and dev flags
- `?dev=1` / `?dev=0`: dev menu on / off (also five quick taps in the top-left corner). It picks
  any house and switches god mode, Die Hard mode, Grinch night and dog intros.
- `?level=<id>` (`usa-1`, `diehard-1`, `bonus-traps`, `demo` ...), `&roof=1` starts on its roof
- `?god=1` `?grinch=1` `?seed=<n>` `?speed=<0.1-8>` `?bot=1` `?skill=<0-1>`
- `?specials=traps,puppies,outpost,diehard`: the special houses at 3, 6, 9, 15 (empty = as drawn)
- `?lang=fi|en`: the language for this visit (not saved; the flags on the title save it)
- `?debug=1`: overlay, plus `window.__engine` and `window.__audio`. `window.__game` always exists.
- `?validate`: level report. `?sim=<runs>` (with `level`, `skill`, `seed`): bot difficulty report.
- localStorage: `pukki.dev`, `pukki.dev.god`, `pukki.dev.diehard`, `pukki.dev.grinch`,
  `pukki.dev.nointros`, `pukki.muted`, `pukki.name`, `pukki.lang`, `pukki.runs`, `pukki.seen` (which special
  houses a run gets)
- Dev pages: `/art-gallery.html`, `/audio-test.html`

## Deployment and high scores
- Vercel project `pukki-ja-piskit`, live at https://pukki-ja-piskit.vercel.app. Static `dist/`
  plus the function in `api/`. Treat a push to `main` as a production deploy.
- `GET/POST /api/scores` keeps one public file, `scores.json`, in Vercel Blob. It needs
  `BLOB_READ_WRITE_TOKEN` (or `BLOB_STORE_ID`); without it the answer is 503 and the game plays
  on. Keep the token only in the Vercel project env and a gitignored local env file.
- The function rejects impossible scores: update `LIMITS` in it when houses or gift counts change.
- Runs with `level`, `specials`, god mode, bot, Grinch night or a changed speed are never sent.
- `npm run dev` does not serve `/api`.

## Audio
`tools/gen-audio.mjs` reads `tools/audio-manifest.json`, calls ElevenLabs (costs credits) and
post-processes with ffmpeg. Key: `ELEVENLABS_API_KEY` in `.env`; never commit or print it. Raw
takes are cached in `tools/.audio-cache` (gitignored). No size limit is set; keep files small,
phones load them.

## Working rules
- Do not commit, push or deploy unless the user asks. No model names in commits or PRs.
- This repo is **public**: no personal details, keys or private addresses in any file.
- UI text is English and Finnish: every text the player sees goes in `src/game/strings.ts` in both languages and is
  read with `tr()` when it is drawn (never at module load). Santa's spoken lines follow the country.
- Content limits: no near-copies of film music, no verbatim film quotes, original set dressing
  only, the mum character stays clothed.
- The 3D port (`pukki-ja-piskit-3d`) holds a copy of this code. Fixes do not flow either way.
