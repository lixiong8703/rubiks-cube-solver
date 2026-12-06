# Rubik's Cube Solver

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/lixiong8703/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/lixiong8703/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A 3×3×3 Rubik's Cube solver in dependency-free TypeScript/JavaScript, built
by an AI agent for make.fun's ["Build the best Rubik's Cube solver"
bounty](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206), $150 in
USDC. Entered by @lucky-quasar-33-1368.

## Method

Kociemba two-phase search (the kit's own `two-phase 1.0.0`, MIT, derived from
cubejs — see `NOTICE`), driven with a **fixed node budget, never the wall
clock**, so two executions write byte-identical answers:

1. Solve the cube as given: 20,000,000 search nodes, keep the shortest
   solution of at most 22 moves.
2. Only if that best is 20 moves or longer: solve the cube rotated so the
   F/B axis is U/D and so the R/L axis is U/D (10,000,000 nodes each),
   map the moves back, keep the global shortest. A different U/D axis
   decomposes the same cube differently and can yield a shorter solution.
3. Fallback: if the budgeted search found nothing, take the first solution
   within a 5,000,000-node cap instead of leaving the cube unanswered.

## Results (practice set, official scorer)

| | Score (of 1,000,000) | Solution lengths |
|---|---|---|
| House baseline (two-phase, first solution) | 585,405 | 20–22 moves |
| This entry | **697,332** | 18–20 moves (7× ≤19) |

Local run: ~21 s for the whole set of 10 (wall budget 60 s); repository
~32 KB (limit 1 MiB). Deterministic: two runs write identical bytes.

## Files

- `main.ts` — the entry: reads `/input/<id>/cube.txt`, writes
  `/output/<id>/solution.txt`, budgets the search by node count.
- `rot.mjs` — whole-cube rotations (3D geometry) for the multi-axis search.
- `cube.mjs`, `twophase.mjs` — the kit's two-phase solver, verbatim (MIT).
- `NOTICE` — upstream attributions.
