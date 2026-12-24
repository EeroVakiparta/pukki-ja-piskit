# Real-house layout round: common brief

The owner rejected the first layout studies (`docs/layouts/*.md`) because the houses were
composites and reconstructions. **No fake houses.** Every house in the game must be a
REAL house that is (or recently was) for sale, with its layout taken from the floor plan
in its own listing on a local real-estate website.

## What to deliver
One file: `docs/layouts/real/<country>.md`. Edit nothing else. No code, no commits.

Find **6 real listings** (5 for the game + 1 spare) of typical family houses that each
have a readable **floor plan image** in the listing, ordered small/simple to
large/complex. Look at the floor plan image itself (screenshot the page and read it) and
transcribe it. A listing without a floor plan does not count. If you cannot find enough
real plans, deliver fewer and say so. Never fill a gap with an invented or "typical" plan.

For each house:
1. **Listing facts:** site, listing URL, date you saw it, house type in the local term,
   town/region (no street address, no seller or agent names), year built, living area,
   number of rooms in the local notation (e.g. 4h+k+s, 4LDK, 5.5 Zimmer, 4 tầng 5PN),
   storeys, asking price.
2. **Room list per storey** with the listing's own room names (local language + English)
   and sizes where the plan gives them.
3. **The plan, one grid per storey** (storeys are now separate maps in the game, joined by
   stairs or an elevator: do NOT lay storeys side by side). Grid characters:
   `#` wall, `.` floor, `D` door (hinged or sliding; note which), `W` window in an outer
   wall (drawn, not walkable), `S` stair tile, `L` elevator (lift) tile, ` ` outside,
   `~` outdoor area that belongs to the house and is walkable (terrace, balcony, yard,
   roof terrace). One tile is about 0.8–0.9 m: say the scale you used. Keep the real
   room arrangement, proportions, door positions and which way the house faces. Every row
   the same length.
4. **Room labels:** a list `name @ x,y` (tile inside the room) for every room on every
   storey, so the plan can be drawn with correct labels.
5. **Fixed features on the plan:** where the fireplace/stove/chimney, kitchen counter,
   bathroom fixtures, sauna, stairs direction (which storey each stair links to) and
   elevator really are, as `kind @ x,y w×h`.
6. **Game notes:** the most plausible way Santa gets in and out of THIS house (a real
   chimney/fireplace if it has one; otherwise roof terrace, balcony, etc.), where this
   family would put the tree, where dogs would be.
7. **Deviations:** every place where your grid differs from the listing plan, and why.

End the file with: what local buyers' floor plans have in common (so the art can match),
the sites that worked and the ones that blocked you, and anything unconfirmed.

## How to browse
- Try plain fetch/search first to find listing URLs. Listing sites are often
  bot-protected: then use the built-in browser (`mcp__Claude_Browser__*`). Other agents
  share that browser: create your OWN tab with `tabs_create`, pass its `tabId` to every
  call, never touch other tabs, and close your tab when done.
- A CAPTCHA, bot check, login wall or a refused site is a deliberate no: stop on that
  site, note it, and use another site. Never try to get around it.
- Go gently: a few seconds between page loads, one page at a time.
- Decline non-essential cookies. Do not log in, do not contact sellers, do not fill forms,
  do not download files (view images in the page; screenshots are fine).
- Do not copy the listings' images or long text into the repo: transcribe the plan into
  the grid and summarise in your own words. Keep the URL as the source.
- Do not spawn sub-agents.

Final report (short): the houses found (type, size, storeys, site), which sites worked or
blocked, how sure you are of each transcription, and what you could not get.
