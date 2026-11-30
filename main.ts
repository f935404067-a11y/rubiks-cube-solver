// Rubik's Cube solver entry for make.fun's rubiks-cube-solver-01-run-20261129 ($175).
//
// Strategy (my own search driver over the kit's MIT two-phase core, cube.mjs / twophase.mjs,
// the house baseline's solver, see NOTICE):
//   1. First solution in each of the three two-phase axes: the two-phase length depends on
//      which pair of faces is U/D, so the same cube is solved with U, F and R on top in turn
//      (whole-cube rotations, moves mapped back), keeping the shortest first solution.
//   2. Improvement: in each orientation, keep searching for strictly shorter solutions
//      (maxLength = best - 1, first: false) under a fixed node budget.
//   3. Deterministic throughout: every budget is a count of search nodes, never the clock,
//      so the two grading executions agree byte for byte. No network, no files outside
//      /bot, /input, /output, no clock reads.
//
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Search nodes spent improving one cube in one orientation (stage 2). */
const IMPROVE_NODES = 3000000;
/** First solutions are only ever asked for up to this length (the baseline's cap). */
const FIRST_MAX_LENGTH = 22;

// ---------------------------------------------------------------- whole-cube rotations
// A facelet slot (face, row, col) has a 3D position; a rotation is a 3x3 signed permutation
// matrix. Rotating the facelet string and relabelling colours so the centres are canonical
// again (U, R, F, D, L, B) gives the same physical cube with another pair of faces on U/D.

const FACES = 'URFDLB';

function slotPos(face: string, row: number, col: number): [number, number, number] {
  switch (face) {
    case 'U': return [col - 1, 1, row - 1];
    case 'D': return [col - 1, -1, 1 - row];
    case 'F': return [col - 1, 1 - row, 1];
    case 'B': return [1 - col, 1 - row, -1];
    case 'R': return [1, 1 - row, 1 - col];
    default: return [-1, 1 - row, col - 1]; // L
  }
}

function posSlot(x: number, y: number, z: number, nx: number, ny: number, nz: number): [string, number, number] {
  let face: string;
  let row: number;
  let col: number;
  if (ny === 1) { face = 'U'; row = z + 1; col = x + 1; }
  else if (ny === -1) { face = 'D'; row = 1 - z; col = x + 1; }
  else if (nz === 1) { face = 'F'; row = 1 - y; col = x + 1; }
  else if (nz === -1) { face = 'B'; row = 1 - y; col = 1 - x; }
  else if (nx === 1) { face = 'R'; row = 1 - y; col = 1 - z; }
  else { face = 'L'; row = 1 - y; col = z + 1; }
  return [face, row, col];
}

type Mat = [[number, number, number], [number, number, number], [number, number, number]];
const matVec = (M: Mat, v: [number, number, number]): [number, number, number] => [
  M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
  M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
  M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
];
const matInv = (M: Mat): Mat => [
  [M[0][0], M[1][0], M[2][0]],
  [M[0][1], M[1][1], M[2][1]],
  [M[0][2], M[1][2], M[2][2]],
];
const NORMALS: Record<string, [number, number, number]> = {
  U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0],
};

function rotateFacelets(s: string, M: Mat): string {
  const Mi = matInv(M);
  const out = new Array<string>(54);
  for (let fi = 0; fi < 6; fi++) {
    const face = FACES[fi];
    const n2 = NORMALS[face];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const p2 = slotPos(face, row, col);
        const p = matVec(Mi, p2);
        const n = matVec(Mi, n2);
        const [sf, sr, sc] = posSlot(p[0], p[1], p[2], n[0], n[1], n[2]);
        out[fi * 9 + row * 3 + col] = s[FACES.indexOf(sf) * 9 + sr * 3 + sc];
      }
    }
  }
  return out.join('');
}

/** Relabel colours so the centres read U, R, F, D, L, B again. */
function canonicalize(rs: string): string {
  const L: Record<string, string> = {};
  for (let i = 0; i < 6; i++) L[rs[9 * i + 4]] = FACES[i];
  return [...rs].map((c) => L[c]).join('');
}

function rotateCube(s: string, M: Mat): string {
  return canonicalize(rotateFacelets(s, M));
}

/** The three two-phase axes: which old face ends up on top (U). */
const ORIENTS: { name: string; M: Mat }[] = [
  { name: 'U', M: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { name: 'F', M: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] },
  { name: 'R', M: [[0, 0, 1], [1, 0, 0], [0, 1, 0]] },
];

/** Map a move of the rotated frame back to a move of the original frame (same power). */
function faceMap(M: Mat): Record<string, string> {
  const map: Record<string, string> = {};
  for (const f of FACES) {
    const n2 = matVec(M, NORMALS[f]);
    const nf = Object.keys(NORMALS).find((k) => NORMALS[k].join() === n2.join()) as string;
    map[nf] = f;
  }
  return map;
}

function mapBack(fm: Record<string, string>, moves: number[]): number[] {
  return moves.map((m) => FACES.indexOf(fm[FACES[(m / 3) | 0]]) * 3 + (m % 3));
}

// ---------------------------------------------------------------- the solver

initTables();

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  const trials = ORIENTS.map((o) => ({
    cube: Cube.fromFacelets(rotateCube(facelets, o.M)) as Cube,
    fm: faceMap(o.M),
  }));

  // Stage 1: a first solution (at most 22 moves) in each orientation; keep the shortest.
  let bestLen = Infinity;
  let bestMoves: number[] | null = null;
  for (const t of trials) {
    const r = solve(t.cube, { maxLength: FIRST_MAX_LENGTH, first: true });
    if (r.moves !== null && r.moves.length < bestLen) {
      bestLen = r.moves.length;
      bestMoves = mapBack(t.fm, r.moves);
    }
  }

  // Stage 2: in each orientation, search for strictly shorter solutions under a fixed
  // node budget. A trial that finds nothing leaves the incumbent untouched, so no cube
  // is ever left without the stage-1 answer.
  if (bestMoves !== null) {
    for (const t of trials) {
      const r = solve(t.cube, { maxLength: bestLen - 1, nodes: IMPROVE_NODES, first: false });
      if (r.moves !== null && r.moves.length < bestLen) {
        bestLen = r.moves.length;
        bestMoves = mapBack(t.fm, r.moves);
      }
    }
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (bestMoves ?? []).map(moveName).join(' ') + '\n');
}
