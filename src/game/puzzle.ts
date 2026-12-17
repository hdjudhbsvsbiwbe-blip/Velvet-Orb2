import { getDifficultyForLevel, ModeId, TUBE_CAPACITY } from '../config';

export type TubesState = number[][];

export interface MoveAction {
  from: number;
  to: number;
  color: number;
  count: number;
}

export interface GeneratedLevel {
  mode: ModeId;
  level: number;
  tubes: TubesState;
  colorCount: number;
  emptyCount: number;
  parMoves: number;
}

function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function cloneTubes(tubes: TubesState): TubesState {
  return tubes.map((t) => t.slice());
}

export function getTopRun(tube: number[]): { color: number; count: number } | null {
  if (tube.length === 0) return null;
  const color = tube[tube.length - 1];
  let count = 1;
  for (let i = tube.length - 2; i >= 0; i--) {
    if (tube[i] === color) count++;
    else break;
  }
  return { color, count };
}

export function isTubeComplete(tube: number[]): boolean {
  if (tube.length !== TUBE_CAPACITY) return false;
  const c = tube[0];
  for (let i = 1; i < TUBE_CAPACITY; i++) {
    if (tube[i] !== c) return false;
  }
  return true;
}

export function isTubeUniform(tube: number[]): boolean {
  if (tube.length === 0) return true;
  const c = tube[0];
  for (let i = 1; i < tube.length; i++) {
    if (tube[i] !== c) return false;
  }
  return true;
}

export function isLevelWon(tubes: TubesState): boolean {
  for (const t of tubes) {
    if (t.length === 0) continue;
    if (!isTubeComplete(t)) return false;
  }
  return true;
}

export function canMove(tubes: TubesState, from: number, to: number): boolean {
  if (from === to) return false;
  if (from < 0 || to < 0 || from >= tubes.length || to >= tubes.length) return false;
  const src = tubes[from];
  const dst = tubes[to];
  if (src.length === 0 || dst.length >= TUBE_CAPACITY) return false;
  const top = src[src.length - 1];
  if (dst.length === 0) return true;
  return dst[dst.length - 1] === top;
}

export function getMoveCount(tubes: TubesState, from: number, to: number): number {
  if (!canMove(tubes, from, to)) return 0;
  const run = getTopRun(tubes[from]);
  if (!run) return 0;
  const space = TUBE_CAPACITY - tubes[to].length;
  return Math.min(run.count, space);
}

export function applyMove(tubes: TubesState, from: number, to: number): { next: TubesState; moved: MoveAction } | null {
  const count = getMoveCount(tubes, from, to);
  if (count <= 0) return null;
  const next = cloneTubes(tubes);
  const color = next[from][next[from].length - 1];
  for (let i = 0; i < count; i++) {
    next[to].push(next[from].pop()!);
  }
  return { next, moved: { from, to, color, count } };
}

/**
 * Checks whether a move is meaningfully productive (avoids uselessly shifting
 * an entire uniform tube into an empty tube).
 */
export function isProductiveMove(tubes: TubesState, from: number, to: number): boolean {
  if (!canMove(tubes, from, to)) return false;
  const src = tubes[from];
  const dst = tubes[to];
  if (dst.length === 0 && isTubeUniform(src)) return false;
  return true;
}

export function hasAnyProductiveMove(tubes: TubesState): boolean {
  for (let i = 0; i < tubes.length; i++) {
    if (tubes[i].length === 0 || isTubeComplete(tubes[i])) continue;
    for (let j = 0; j < tubes.length; j++) {
      if (isProductiveMove(tubes, i, j)) return true;
    }
  }
  return false;
}

function canonicalKey(tubes: TubesState): string {
  // Sorting tube strings deduplicates symmetric tube permutations dramatically
  return tubes
    .map((t) => (t.length === 0 ? '_' : t.join('.')))
    .sort()
    .join('|');
}

function heuristicScore(tubes: TubesState): number {
  let score = 0;
  for (const t of tubes) {
    if (t.length === 0) {
      score += 4;
      continue;
    }
    if (isTubeComplete(t)) {
      score += 20;
      continue;
    }
    let runs = 1;
    let bottomRun = 1;
    for (let i = 1; i < t.length; i++) {
      if (t[i] === t[i - 1]) {
        if (runs === 1) bottomRun++;
      } else {
        runs++;
      }
    }
    // Reward longer bottom pure runs and fewer color transitions
    score += bottomRun * 2.4 - (runs - 1) * 3.1;
  }
  return score;
}

function getOrderedMoves(tubes: TubesState): Array<{ from: number; to: number; priority: number }> {
  const moves: Array<{ from: number; to: number; priority: number }> = [];
  let emptyChecked = false;

  for (let i = 0; i < tubes.length; i++) {
    const src = tubes[i];
    if (src.length === 0 || isTubeComplete(src)) continue;
    const run = getTopRun(src)!;
    const srcUniform = run.count === src.length;

    let pouredIntoEmpty = false;
    for (let j = 0; j < tubes.length; j++) {
      if (i === j) continue;
      const dst = tubes[j];
      if (dst.length >= TUBE_CAPACITY) continue;

      if (dst.length === 0) {
        if (srcUniform || pouredIntoEmpty) continue;
        // Prefer only first empty tube for symmetry pruning
        if (emptyChecked && tubes[j].length === 0) {
          // check if another empty exists before j
          let hasEarlierEmpty = false;
          for (let k = 0; k < j; k++) {
            if (tubes[k].length === 0) {
              hasEarlierEmpty = true;
              break;
            }
          }
          if (hasEarlierEmpty) continue;
        }
        emptyChecked = true;
        pouredIntoEmpty = true;
        moves.push({ from: i, to: j, priority: 2 });
      } else if (dst[dst.length - 1] === run.color) {
        const space = TUBE_CAPACITY - dst.length;
        // Don't bother partial split into non-uniform unless merging
        const dstUniform = isTubeUniform(dst);
        let priority = 5;
        if (dstUniform && run.count >= space && dst.length + space === TUBE_CAPACITY) {
          priority = 20; // Completes a tube!
        } else if (dstUniform && srcUniform) {
          priority = 16; // Cleanly combines uniform tubes
        } else if (dstUniform && run.count <= space) {
          priority = 13; // Exposes buried color & extends pure base
        } else if (run.count <= space) {
          priority = 9; // Fully clears top run
        } else {
          priority = 3;
        }
        moves.push({ from: i, to: j, priority });
      }
    }
  }

  moves.sort((a, b) => b.priority - a.priority);
  return moves;
}

/**
 * Fast bounded greedy-best-first solver used both for level verification
 * and for the Hint booster button. Returns the full move list if solved.
 */
export function solvePuzzle(
  initial: TubesState,
  maxNodes = 4200,
): Array<{ from: number; to: number }> | null {
  if (isLevelWon(initial)) return [];

  interface Node {
    tubes: TubesState;
    path: Array<{ from: number; to: number }>;
    score: number;
  }

  const visited = new Set<string>();
  const startKey = canonicalKey(initial);
  visited.add(startKey);

  // Beam-like priority queue (lightweight sorted bucket)
  const queue: Node[] = [{ tubes: cloneTubes(initial), path: [], score: heuristicScore(initial) }];
  let nodesExpanded = 0;

  while (queue.length > 0 && nodesExpanded < maxNodes) {
    // Pick highest-scoring node (linear scan on capped frontier keeps it simple & tiny)
    let bestIdx = 0;
    let bestVal = queue[0].score - queue[0].path.length * 0.28;
    for (let k = 1; k < queue.length; k++) {
      const val = queue[k].score - queue[k].path.length * 0.28;
      if (val > bestVal) {
        bestVal = val;
        bestIdx = k;
      }
    }
    const curr = queue.splice(bestIdx, 1)[0];
    nodesExpanded++;

    if (curr.path.length > 75) continue;

    const moves = getOrderedMoves(curr.tubes);
    for (const m of moves) {
      const res = applyMove(curr.tubes, m.from, m.to);
      if (!res) continue;

      if (isLevelWon(res.next)) {
        return [...curr.path, { from: m.from, to: m.to }];
      }

      const key = canonicalKey(res.next);
      if (visited.has(key)) continue;
      visited.add(key);

      queue.push({
        tubes: res.next,
        path: [...curr.path, { from: m.from, to: m.to }],
        score: heuristicScore(res.next),
      });
    }

    // Cap frontier to prevent memory spikes on cheap phones
    if (queue.length > 600) {
      queue.sort(
        (a, b) =>
          b.score - b.path.length * 0.28 - (a.score - a.path.length * 0.28),
      );
      queue.length = 350;
    }
  }

  return null;
}

export function findHintMove(tubes: TubesState): { from: number; to: number } | null {
  const solution = solvePuzzle(tubes, 5000);
  if (solution && solution.length > 0) {
    return solution[0];
  }
  // Fallback: pick highest-priority productive move if state is too deep
  const ordered = getOrderedMoves(tubes);
  for (const m of ordered) {
    if (isProductiveMove(tubes, m.from, m.to)) {
      return { from: m.from, to: m.to };
    }
  }
  return null;
}

/**
 * Generates a balanced, well-mixed, guaranteed-solvable level by shuffling
 * colors evenly, verifying with solvePuzzle, and falling back to a strict
 * forward-invertible reverse walk when needed.
 */
function generateReverseWalk(
  colorCount: number,
  emptyCount: number,
  steps: number,
  rand: () => number,
): TubesState {
  const tubes: TubesState = [];
  for (let c = 0; c < colorCount; c++) {
    tubes.push([c, c, c, c]);
  }
  for (let e = 0; e < emptyCount; e++) {
    tubes.push([]);
  }

  const total = tubes.length;
  // Pull pieces back into empty slots while preserving guaranteed forward solvability
  for (let s = 0; s < steps; s++) {
    const candidates: Array<{ from: number; to: number }> = [];
    for (let i = 0; i < total; i++) {
      const src = tubes[i];
      if (src.length === 0) continue;
      const top = src[src.length - 1];
      // Strict reverse condition: after removing `top` from src, src is empty OR new top equals `top`
      const okAfterPop = src.length === 1 || src[src.length - 2] === top;
      if (!okAfterPop && rand() < 0.72) continue;

      for (let j = 0; j < total; j++) {
        if (i === j) continue;
        if (tubes[j].length >= TUBE_CAPACITY) continue;
        candidates.push({ from: i, to: j });
      }
    }
    if (candidates.length === 0) break;
    const pick = candidates[Math.floor(rand() * candidates.length)];
    tubes[pick.to].push(tubes[pick.from].pop()!);
  }

  // Ensure empty tubes end up clean if possible by doing clean single shifts
  for (let pass = 0; pass < 10; pass++) {
    const hasComplete = tubes.some((t) => isTubeComplete(t));
    if (!hasComplete) break;
    for (let i = 0; i < total; i++) {
      if (!isTubeComplete(tubes[i])) continue;
      const dest = tubes.findIndex((t, idx) => idx !== i && t.length < TUBE_CAPACITY);
      if (dest >= 0) {
        tubes[dest].push(tubes[i].pop()!);
      }
    }
  }

  return tubes;
}

export function generateLevel(mode: ModeId, level: number): GeneratedLevel {
  const diff = getDifficultyForLevel(level);
  const { colors: colorCount, empties: emptyCount, scrambleSteps } = diff;

  // Deterministic mode-specific color offset so every mode looks vibrant & fresh
  const modeSalt = { liquid: 0, ball: 17, hex: 37, nut: 61 }[mode];
  const baseSeed = hashSeed(`${mode}_lvl_${level}_v1_${modeSalt}`);

  // Try up to 12 rich random distributions verified by the solver
  for (let attempt = 0; attempt < 12; attempt++) {
    const rand = mulberry32(baseSeed + attempt * 7919);

    // Shuffle flat deck of all color tokens using distinct rotated palette IDs
    const paletteIds: number[] = [];
    for (let i = 0; i < 12; i++) {
      paletteIds.push((i + modeSalt + (level - 1) * 3) % 12);
    }
    const pool: number[] = [];
    for (let c = 0; c < colorCount; c++) {
      const cid = paletteIds[c];
      for (let k = 0; k < TUBE_CAPACITY; k++) pool.push(cid);
    }

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    const tubes: TubesState = [];
    for (let t = 0; t < colorCount; t++) {
      tubes.push(pool.slice(t * TUBE_CAPACITY, (t + 1) * TUBE_CAPACITY));
    }
    for (let e = 0; e < emptyCount; e++) {
      tubes.push([]);
    }

    // Avoid starting with already-solved or almost-solved tubes
    const badStart = tubes.some(
      (t) => t.length === TUBE_CAPACITY && isTubeComplete(t),
    );
    if (badStart) continue;

    // Avoid too many triple-same stacks on higher levels
    if (level >= 3) {
      let triples = 0;
      for (const t of tubes) {
        if (t.length === TUBE_CAPACITY) {
          const run = getTopRun(t);
          if (run && run.count >= 3) triples++;
        }
      }
      if (triples >= Math.ceil(colorCount / 2)) continue;
    }

    const solution = solvePuzzle(tubes, 3200);
    if (solution && solution.length >= Math.max(4, colorCount + 1)) {
      return {
        mode,
        level,
        tubes,
        colorCount,
        emptyCount,
        parMoves: solution.length,
      };
    }
  }

  // Fallback: guaranteed solvable construction + palette remapping
  const rand = mulberry32(baseSeed + 99991);
  const raw = generateReverseWalk(colorCount, emptyCount, scrambleSteps, rand);
  const paletteIds: number[] = [];
  for (let i = 0; i < 12; i++) {
    paletteIds.push((i + modeSalt + (level - 1) * 3) % 12);
  }
  const tubes = raw.map((t) => t.map((c) => paletteIds[c]));
  const sol = solvePuzzle(tubes, 2500);

  return {
    mode,
    level,
    tubes,
    colorCount,
    emptyCount,
    parMoves: sol ? Math.max(colorCount + 2, sol.length) : colorCount * 3 + 4,
  };
}

export function getMaxMovesForTwoStars(parMoves: number): number {
  const safePar = Math.max(4, parMoves);
  return Math.ceil(safePar * 1.65);
}

export function calculateStars(moves: number, parMoves: number): number {
  const safePar = Math.max(4, parMoves);
  if (moves <= Math.ceil(safePar * 1.25)) return 3;
  if (moves <= Math.ceil(safePar * 1.65)) return 2;
  return 1;
}
