# Pukki ja Piskit

A Santa versus dogs game for your phone. Slide down the chimney, sneak through the house, put
the gifts under the tree and get out with your trousers on.

**Play:** https://pukki-ja-piskit.vercel.app

- One run is 15 houses in five countries, drawn from 25 based on real floor plans.
- Your clothes are your health. A bite takes a piece; lose all six and the night is over.
- Touch: steer with one thumb, JUMP and USE with the other.
  Keyboard: WASD or arrows, Space to jump, E or Enter to use.

**Development menu:** https://pukki-ja-piskit.vercel.app/?dev=1 opens any house, including the
bonus houses. Turn it off with `?dev=0`.

## Run locally

Needs Node.js.

```
npm install
npm run dev        # http://localhost:5199
npm run typecheck
npm run build      # static site in dist/
```

The dev server does not serve the high-score list (a Vercel function in `api/` that needs a
Vercel Blob store); the game works without it.

## How it is made

TypeScript, Vite, Canvas 2D and Web Audio, without a game engine. All graphics are drawn in code
(`src/art`). Sounds, voices and music were generated with ElevenLabs. The rules are in
[docs/DESIGN.md](docs/DESIGN.md), the code map in [CLAUDE.md](CLAUDE.md).

## Licence

No licence has been chosen for this repository yet.
