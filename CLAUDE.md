# Pukki ja Piskit

Mobile browser game: Santa delivers gifts and dodges household dogs. Read
`docs/DESIGN.md` first (rules, feel targets, code ownership) and `src/types.ts`
(all shared contracts).

- Stack: Vite + TypeScript, Canvas 2D, Web Audio, no runtime dependencies, no backend.
- `npm run dev` (port 5199) · `npm run typecheck` · `npm run build`
- Art is drawn in code (`src/art`), sound is generated with ElevenLabs
  (`npm run audio`, key in `.env` as `ELEVENLABS_API_KEY`, never committed or printed).
- `src/types.ts` is the contract between engine, art and audio. Change it only on purpose
  and update all three sides.
- Hosted on Vercel as a static site (build output `dist/`).
