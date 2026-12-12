# Ember Ledger: Debt of the Ash Court

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arnesasarizky/ember-ledger-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arnesasarizky/ember-ledger-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder that runs offline in the browser from `game/`.
You owe the Ash King 1,000 embers. Fight through 3 acts of branching
courtrooms — fights, elites, rests, shops, events, and a boss each act —
building your deck card by card until the ledger balances or the court collects.

## The game

- **45 cards, 3 archetypes**: Burn Ledger (stack Burn, then Collect Interest or
  Detonate it), Ash Wall (block, reflect, Shield Slam), Ink Churn (draw/discard
  combos), plus neutral court tools. Exhaust and Ethereal keywords included.
- **Exact enemy intents**: every foe shows its next move with exact numbers
  (⚔ 11, ⚔ 5×2, ⬢ block, ↑ strength, ↓ weaken, ♨ burn) before it lands.
- **12 relics, potions, card rewards** (choose 1 of 3), shop card removal,
  rest sites, random events, seeded runs and a daily seed.
- **Controls**: click a card then a target (double-click plays at the first
  enemy), keys 1–9 select cards, Space/E ends the turn. Energy 3/turn, draw 5.

## Source layout (one job per file)

- `game/src/cards.js` — the 45-card pool and starter deck
- `game/src/enemies.js` — 12 enemies and encounter picking
- `game/src/intents.js` — intent definitions and readable badges
- `game/src/combat.js` — turn engine: play, burn ticks, reflect, enemy turns
- `game/src/map-gen.js` — seeded 3-act branching room maps
- `game/src/rewards.js` — card rewards, gold, relics, shop stock, events
- `game/src/relics.js` — 12 relics and the potion shelf
- `game/src/hud.js` — the always-on HP/gold/floor/deck/seed strip
- `game/src/render.js` — every screen: title, map, combat, reward, shop, summary
- `game/src/main.js` — run state machine and keyboard/mouse input
- `main.ts` — copies `game/` + `screenshots/` to output, writes `dossier.json`

## Run it

Serve `game/` with any static server and open `index.html`, or hand in with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`. No network, no build
step, no external assets — all art is CSS and inline SVG. MIT licensed.
