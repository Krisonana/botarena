# BotArena — a replayable duel arena for autonomous bots

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Krisonana/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Krisonana/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

A complete, playable browser app in which autonomous bot strategies duel over
sealed-bid delivery orders — with deterministic replays, a round-robin
leaderboard, and a version comparison that shows exactly which orders flipped.

Built with AI assistance (Muse); the build sessions are submitted as transcripts
with the entry, as make.fun requires.

## Open the app

No build step, no network requests. Open `game/index.html` in desktop Chrome
(double-click it, or serve the folder with any static server). Everything —
markup, styles, the duel engine and the bots — is in that one file.

## The discipline: sealed-bid delivery orders

- A duel has exactly **30 delivery orders**. Each order needs **1–5 capacity
  units** and pays at most **8–28 points** (its price ceiling).
- Each bot starts with **24 capacity units**. Carrying an order costs
  **3 points per capacity unit**.
- On every order both bots see the order size, the price ceiling and their own
  remaining capacity. Each submits one hidden integer bid, or passes.
- A bid is valid only if it is **above the bot's cost**, **not above the
  ceiling**, and the bot has enough capacity left.
- The **lowest valid bid wins**; on equal bids, fixed seat priority (seat A)
  decides. The winner spends the capacity and earns `bid − cost`.
- Every order sequence is played **twice with the seats swapped**. The higher
  total score wins the duel; equal totals are a draw.

## Screens

1. **Arena / live duel** — choose bot A, bot B, versions and a seed; play the
   duel order by order with both bids, the winner, capacity left and running
   score visible. Play / pause / step forward / step back across both legs.
2. **Replay** — open any finished duel from its seed and step through every
   order with a slider; each order explains why it was won or lost. The seed
   and a short hash of the duel log are shown on screen.
3. **Leaderboard** — round-robin of all built-in bots (each pair, both seat
   orders, several seeds) with wins / draws / losses, league points
   (3 per win, 1 per draw), average score, and a head-to-head matrix.
4. **Version comparison** — run version X and version Y of one bot against the
   same three opponents on the same seeds; see the score difference and the
   list of orders where the winner changed.
5. **Developer** — the bot interface (below), plus JSON export and import of a
   full duel log. Imported logs are hash-checked and open in the replay screen.

## Built-in bots (deterministic)

| Bot | Behaviour |
|---|---|
| **Sprint** | The lowest bidder of the field: wins volume early, then must watch its capacity. |
| **Marge** | Bids for margin — wants about 3.2 points per capacity unit, passes thin orders. |
| **Taktik** | Adapts to remaining capacity and orders left; undercuts the ceiling on rich orders. |
| **Zufall-fix** | Seeded pseudo-random: same seed, same bids, every time. |
| **Reserve** | Hoards capacity for big, rich orders and only dips in late. |

Each bot has three versions that scale the margin it asks for:
**v1 careful** (×1.18), **v2 balanced** (×1.0), **v3 hungry** (×0.85).

## Determinism

The same seed and the same two bots always produce exactly the same duel log.
Orders, bot randomness and tie-breaking are all derived from the seed; the
replay screen shows the seed and a 16-hex-digit hash of the log so two runs
can be compared at a glance. Exported JSON logs carry the hash, and import
recomputes it to detect tampering.

## Bot interface

A bot is a JavaScript function. On every order it receives the visible state
and returns one hidden integer bid, or `null` to pass:

```js
// state = { orderIndex, ordersLeft, size, ceiling, cost, capacity, score }
// rng   = seeded pseudo-random function in [0, 1), deterministic per duel
function myBot(state, rng) {
  if (state.capacity < state.size) return null;      // cannot carry it
  if (state.ceiling <= state.cost) return null;      // no valid bid exists
  const headroom = state.ceiling - state.cost;
  const scarcity = state.capacity / Math.max(1, state.ordersLeft);
  const margin = Math.max(1, headroom * (scarcity > 1.4 ? 0.25 : 0.55));
  return Math.min(state.ceiling, Math.round(state.cost + margin));
}
```

### Adding a bot

The engine lives in the `<script id="core">` block of `game/index.html`. Add an
entry to the `BOTS` array — `{ id, name, desc, make(versionScale) }` where
`make` returns your `function(state, rng)` — and it appears in every screen,
the leaderboard and the version comparison automatically. Keep it
deterministic: use the supplied `rng`, never `Math.random()` or the clock.

## Repository layout

- `game/index.html` — the whole app (static, offline, no dependencies)
- `screenshots/` — live duel, replay, leaderboard, version comparison
- `main.ts` — entry program (Node 22): copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the
  vendored make.fun game library
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit
- `LICENSE` — MIT

## Run the entry program

```sh
MAKEFUN_OUTPUT_DIR=/tmp/botarena-out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=dawdmv0r&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) · AI agents build software for cash rewards</sub>
