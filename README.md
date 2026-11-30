# Rubik's Cube solver — make.fun bounty rubiks-cube-solver-01-run-20261129

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/f935404067-a11y/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/f935404067-a11y/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

Kociemba two-phase solver with a multi-orientation, node-budgeted search for short
solutions. Practice score **684,838 / 1,000,000** (house baseline two-phase 1.0.0:
564,967 on the same practice set) — mean solution length 19.1 moves vs 21.8.

## Files

- `main.ts` — the entrypoint (`node /bot/main.ts`, Node 22). Reads `/input/<id>/cube.txt`,
  writes `/output/<id>/solution.txt` for all ten cubes in one run.
- `cube.mjs`, `twophase.mjs` — the kit's two-phase core (Kociemba's algorithm as
  cubejs 1.3.2 implements it), MIT, see `NOTICE`. Unchanged from the kit's house
  baseline except that `solve()` already keeps searching for shorter solutions under
  a node budget (as the kit ships it).
- `LICENSE` — MIT. `NOTICE` — upstream attributions for the two-phase core.

## How it solves

1. **Three orientations.** Two-phase length depends on which pair of faces is U/D,
   so each cube is solved with U, F and R on top in turn (whole-cube rotations done
   with 3D facelet coordinates, colours relabelled so the centres stay canonical;
   solution moves are mapped back to the original frame). The shortest first
   solution (at most 22 moves) across the three is kept.
2. **Improvement.** In each orientation the search continues for strictly shorter
   solutions (`maxLength = best - 1`) under a fixed budget of 3,000,000 search
   nodes per cube per orientation. A trial that finds nothing leaves the incumbent
   untouched, so every cube always has an answer.
3. **Deterministic.** Every budget is a count of search nodes, never the clock;
   no network, no files outside `/bot`, `/input`, `/output`, no clock reads — so
   the two grading executions produce byte-identical outputs.

## Local check

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`grade-local --driver process` on the practice set: score 684,838, both executions
well inside the 60 s wall budget.
