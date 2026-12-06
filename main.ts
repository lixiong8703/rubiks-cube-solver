// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261206.
// One program answers a whole set of 10 cubes in one run: node /bot/main.ts
// reads /input/<id>/cube.txt and writes /output/<id>/solution.txt.
//
// Method (see REQ.md for the evidence): Kociemba two-phase search
// (baselines/two-phase, MIT), driven with a fixed NODE budget per cube —
// never the wall clock, so two executions write the same bytes.
//   1. I axis (the cube as given): 20,000,000 nodes, keep the shortest
//      solution of at most 22 moves found.
//   2. Only if that best is 20 moves or longer: solve the cube rotated so
//      the F/B axis is U/D (X) and so the R/L axis is U/D (Z), 10,000,000
//      nodes each, map the moves back, keep the global shortest. A different
//      U/D axis decomposes the same cube differently and can yield a shorter
//      solution.
//   3. Fallback: if the budgeted search found nothing (never seen in
//      testing), take the first solution within a 5,000,000-node cap
//      instead of leaving the cube unanswered — an answered cube always
//      beats an unanswered one, and the cap keeps the fallback bounded.
//
// Budget (measured on the practice set, Node 24, this machine):
// initTables ~1.8s once; worst-case total ~21s for 10 cubes, well inside
// the 60s wall. The node budget is fixed, so a slower machine only runs
// slower — it never changes the answers.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { rotateFacelets, unrotateMoves, ROT } from './rot.mjs';

const BASE_NODES = 20000000;
const EXTRA_NODES = 10000000;
const TRIGGER_LEN = 20;
const MAX_LEN = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = solve(cube, { maxLength: MAX_LEN, nodes: BASE_NODES, first: false }).moves;
  if (best === null) best = solve(cube, { maxLength: MAX_LEN, nodes: 5000000, first: true }).moves;
  if (best !== null && best.length >= TRIGGER_LEN) {
    for (const M of [ROT.X, ROT.Z]) {
      const r = solve(Cube.fromFacelets(rotateFacelets(facelets, M)), {
        maxLength: MAX_LEN,
        nodes: EXTRA_NODES,
        first: false,
      });
      if (r.moves) {
        const back = unrotateMoves(r.moves, M);
        if (back.length < best.length) best = back;
      }
    }
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}
