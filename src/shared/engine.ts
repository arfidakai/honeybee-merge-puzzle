// Honey Bee engine. Pure functions, no I/O.
// The SAME file runs in the browser (to play) and on the server (to replay a
// run and compute the score itself), so nobody can fake a leaderboard score.

export const RADIUS = 3;
export const DROPS = 40;
export const LEVEL_COUNT = 8;
export const TARGET = 1200;
export const STARS = [600, 1200, 1800] as const;

export const EMPTY = -1;
export const ROCK = -2;
/** Action code: swap the current piece with the Hold slot. Cells are 0..N-1. */
export const HOLD = -1;

export type Cell = { q: number; r: number };

export const CELLS: Cell[] = [];
for (let q = -RADIUS; q <= RADIUS; q++)
  for (let r = -RADIUS; r <= RADIUS; r++)
    if (Math.abs(-q - r) <= RADIUS) CELLS.push({ q, r });

const INDEX = new Map(CELLS.map((c, i) => [`${c.q},${c.r}`, i]));
const DIRS = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
] as const;

export const NEIGHBORS: number[][] = CELLS.map((c) =>
  DIRS.flatMap(([a, b]) => {
    const i = INDEX.get(`${c.q + a},${c.r + b}`);
    return i === undefined ? [] : [i];
  })
);

export type Game = {
  board: number[]; // EMPTY, ROCK, or level 0..LEVEL_COUNT-1
  queue: number[]; // upcoming pieces, queue[0] = current
  hold: number; // EMPTY if nothing held
  left: number; // drops left
  score: number;
  bestCombo: number;
  actions: number[]; // everything the player did, for replay/ghost
};

export type Step = {
  game: Game;
  placedAt: number; // cell index, or -1 for a hold swap
  gain: number;
  combo: number;
};

/** Small deterministic random generator (mulberry32). */
export const makeRng = (seed: number): (() => number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** The daily puzzle: same seed => same rocks, same start, same piece order. */
export const newGame = (seed: number): Game => {
  const r1 = makeRng(seed);
  const board = CELLS.map(() => EMPTY);
  let rocks = 0;
  while (rocks < 4) {
    const i = Math.floor(r1() * CELLS.length);
    const c = CELLS[i];
    if (c && (c.q !== 0 || c.r !== 0) && board[i] === EMPTY) {
      board[i] = ROCK;
      rocks++;
    }
  }
  for (let k = 0; k < 5; k++) {
    let i = Math.floor(r1() * CELLS.length);
    while (board[i] !== EMPTY) i = Math.floor(r1() * CELLS.length);
    board[i] = r1() < 0.6 ? 0 : 1;
  }
  const r2 = makeRng(seed * 7 + 3);
  const queue = Array.from({ length: DROPS + 2 }, () => {
    const x = r2();
    return x < 0.5 ? 0 : x < 0.82 ? 1 : x < 0.96 ? 2 : 3;
  });
  return { board, queue, hold: EMPTY, left: DROPS, score: 0, bestCombo: 0, actions: [] };
};

const group = (board: number[], start: number, level: number): number[] => {
  const seen = new Set([start]);
  const stack = [start];
  while (stack.length) {
    const c = stack.pop() as number;
    for (const n of NEIGHBORS[c] ?? [])
      if (!seen.has(n) && board[n] === level) {
        seen.add(n);
        stack.push(n);
      }
  }
  return [...seen];
};

export const isOver = (g: Game): boolean =>
  g.left <= 0 || g.board.every((v) => v !== EMPTY);

/** Apply one action. Returns null if the action is illegal. */
export const apply = (g: Game, action: number): Step | null => {
  if (isOver(g)) return null;
  const next: Game = {
    ...g,
    board: [...g.board],
    queue: [...g.queue],
    actions: [...g.actions, action],
  };

  if (action === HOLD) {
    if (next.hold === EMPTY) {
      next.hold = next.queue.shift() ?? 0;
      next.queue.push(0);
    } else {
      const cur = next.queue[0] ?? 0;
      next.queue[0] = next.hold;
      next.hold = cur;
    }
    return { game: next, placedAt: -1, gain: 0, combo: 0 };
  }

  if (!Number.isInteger(action) || action < 0 || action >= CELLS.length) return null;
  if (next.board[action] !== EMPTY) return null;

  next.board[action] = next.queue.shift() ?? 0;
  next.left -= 1;

  let combo = 0;
  let gain = 0;
  for (;;) {
    const level = next.board[action] as number;
    if (level >= LEVEL_COUNT - 1) break;
    const g3 = group(next.board, action, level);
    if (g3.length < 3) break;
    combo += 1;
    gain += g3.length * (level + 1) * 10 * combo;
    for (const x of g3) if (x !== action) next.board[x] = EMPTY;
    next.board[action] = level + 1;
  }
  next.score += gain;
  next.bestCombo = Math.max(next.bestCombo, combo);
  return { game: next, placedAt: action, gain, combo };
};

/** Replay a whole run from the seed. Returns null if any action is illegal. */
export const replay = (seed: number, actions: number[]): Game | null => {
  if (actions.length > 400) return null;
  let g = newGame(seed);
  for (const a of actions) {
    const step = apply(g, a);
    if (!step) return null;
    g = step.game;
  }
  return g;
};

export const starsFor = (score: number): number =>
  STARS.filter((s) => score >= s).length;

export const topLevel = (g: Game): number =>
  Math.max(0, ...g.board.filter((v) => v >= 0));

export const LEVELS = [
  { name: 'Pollen', fill: '#fff3b0', edge: '#e8c75a' },
  { name: 'Nectar', fill: '#ffe066', edge: '#d9a21b' },
  { name: 'Drop', fill: '#ffc233', edge: '#c27d0a' },
  { name: 'Comb', fill: '#ff9f1c', edge: '#b35c00' },
  { name: 'Jar', fill: '#ff7a3d', edge: '#a3401a' },
  { name: 'Bee', fill: '#ff5d7a', edge: '#a52645' },
  { name: 'Hive', fill: '#c86bff', edge: '#6f2aa8' },
  { name: 'Queen', fill: '#7cf0ff', edge: '#1b8aa3' },
] as const;
