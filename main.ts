// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261206.
//
// Strategy: Herbert Kociemba's two-phase algorithm (twophase.mjs, derived from
// cubejs 1.3.2, MIT — see NOTICE), run on three whole-cube orientations and
// kept searching past the first solution for shorter ones. A two-phase search
// is tied to its up/down axis, so the same cube is solved with U/D, F/B and
// R/L as the up/down axis (the rotated cubes are built with the two fixed
// 54-facelet permutations below, each verified: a solved cube stays solved,
// four turns of either return the cube, and every mapped-back solution was
// verified against the kit's checker). The shortest solution over the three
// axes wins. The search is budgeted by nodes, never by the clock, so two runs
// write the same bytes: 5,000,000 nodes on the natural axis, 2,000,000 on
// each rotated axis (9,000,000 a cube), plus a bounded 20,000,000-node
// first-solution fallback on the natural axis if all three axes come up
// empty. Local practice run: about 5 s for the set of 10 (plus ~1 s of
// table building), practice score 652,124 against the house baseline's
// 585,405 on the same set.
//
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const FACES = 'URFDLB';

// Whole-cube rotation about the R axis: the new U/D axis is the old F/B axis.
// perm: new facelet i takes the old facelet perm[i]; relabel: an old face's
// colour letter becomes the new face's letter; moveMap: a move on a new face
// answers on the old face moveMap[face] (powers unchanged by a rotation).
const RX_PERM = [53, 52, 51, 50, 49, 48, 47, 46, 45, 11, 14, 17, 10, 13, 16, 9, 12, 15, 0, 1, 2, 3, 4, 5, 6, 7, 8, 18, 19, 20, 21, 22, 23, 24, 25, 26, 42, 39, 36, 43, 40, 37, 44, 41, 38, 35, 34, 33, 32, 31, 30, 29, 28, 27];
const RX_RELABEL = [2, 1, 3, 5, 4, 0];
const RX_MOVEMAP = [5, 1, 0, 2, 4, 3];
// Whole-cube rotation about the F axis: the new U/D axis is the old R/L axis.
const RZ_PERM = [11, 14, 17, 10, 13, 16, 9, 12, 15, 29, 32, 35, 28, 31, 34, 27, 30, 33, 20, 23, 26, 19, 22, 25, 18, 21, 24, 38, 41, 44, 37, 40, 43, 36, 39, 42, 2, 5, 8, 1, 4, 7, 0, 3, 6, 51, 48, 45, 52, 49, 46, 53, 50, 47];
const RZ_RELABEL = [4, 0, 2, 1, 3, 5];
const RZ_MOVEMAP = [1, 3, 2, 4, 0, 5];
const IDENTITY_MAP = [0, 1, 2, 3, 4, 5];

const rotStr = (s, perm, relabel) => {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[i] = FACES[relabel[FACES.indexOf(s[perm[i]])]];
  return out.join('');
};
const mapBack = (moves, moveMap) => moves.map((m) => moveMap[(m / 3) | 0] * 3 + (m % 3));

// Node budgets per cube. The whole set costs about 90M search nodes plus the
// one table build, ~5 s locally; the sandbox wall is 60 s.
const NODES_ID = 5000000;
const NODES_RX = 2000000;
const NODES_RZ = 2000000;
const FALLBACK_NODES = 20000000;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = null;
  const axes = [
    { str: facelets, mm: IDENTITY_MAP, nodes: NODES_ID },
    { str: rotStr(facelets, RX_PERM, RX_RELABEL), mm: RX_MOVEMAP, nodes: NODES_RX },
    { str: rotStr(facelets, RZ_PERM, RZ_RELABEL), mm: RZ_MOVEMAP, nodes: NODES_RZ },
  ];
  for (const ax of axes) {
    const { moves } = solve(Cube.fromFacelets(ax.str), { maxLength: 22, nodes: ax.nodes });
    if (moves) {
      const back = mapBack(moves, ax.mm);
      if (best === null || back.length < best.length) best = back;
    }
  }
  if (best === null) {
    // No axis found one in budget: one bounded first-solution search on the
    // natural axis, so the cube still gets an answer when one exists.
    const { moves } = solve(cube, { maxLength: 22, first: true, nodes: FALLBACK_NODES });
    if (moves) best = moves;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}
