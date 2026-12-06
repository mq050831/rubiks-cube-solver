# Rubik's Cube solver — make.fun rubiks-cube-solver-01-run-20261206

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mq050831/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mq050831/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

One program, `main.ts` (Node 22, no dependencies), answers a set of 10
scrambled 3x3x3 cubes: it reads `/input/<id>/cube.txt` (54-letter facelet
string, Kociemba order) and writes `/output/<id>/solution.txt`, a move
string in the half-turn metric.

## Method

Kociemba's two-phase algorithm (`twophase.mjs`, derived from cubejs 1.3.2,
MIT — see `NOTICE`), run on three whole-cube orientations and kept searching
past the first solution for shorter ones. A two-phase search is tied to its
up/down axis, so each cube is solved with U/D, F/B and R/L as the up/down
axis; the shortest solution over the three axes wins. The search is budgeted
by nodes, never by the clock, so two runs write identical bytes: 5,000,000
nodes on the natural axis, 2,000,000 on each rotated axis, plus a bounded
20,000,000-node first-solution fallback if all three axes come up empty.

## Local run

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Practice set (kit): about 5 s for 10 cubes plus ~1 s of table building,
**score 652,124** — solutions of 19–21 moves. The house baseline
(two-phase 1.0.0, first solution of at most 22 moves) scores 585,405 on the
same set, so this entry beats it by 66,719 points.
