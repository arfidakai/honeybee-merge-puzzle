import { redis } from '@devvit/web/server';
import { isOver, replay } from '../../shared/engine';
import { seedForDay, type LeaderRow } from '../../shared/api';
import { K, TTL_SECONDS } from './keys';
import { todayNumber } from './post';

export const dayOf = async (postId: string): Promise<number> => {
  const raw = await redis.get(K.postDay(postId));
  return raw ? Number(raw) : todayNumber();
};

export const readTop = async (day: number): Promise<LeaderRow[]> => {
  const rows = await redis.zRange(K.board(day), 0, 9, { by: 'rank', reverse: true });
  return rows.map((r) => ({ user: r.member, score: r.score }));
};

/** 1-based rank, highest score first. */
export const rankOf = async (day: number, user: string): Promise<number | null> => {
  const [asc, total] = await Promise.all([
    redis.zRank(K.board(day), user),
    redis.zCard(K.board(day)),
  ]);
  return asc === undefined ? null : total - asc;
};

export const readStreak = async (user: string): Promise<number> =>
  Number((await redis.get(K.streak(user))) ?? '0');

/**
 * The client only sends its list of moves. We replay them on the server with
 * the same engine, so the score can't be faked. Only the best run counts.
 */
export const submitRun = async (day: number, user: string, actions: number[]) => {
  const game = replay(seedForDay(day), actions);
  if (!game) return { ok: false as const, reason: 'Invalid run' };
  if (!isOver(game)) return { ok: false as const, reason: 'Run not finished' };

  const prev = await redis.zScore(K.board(day), user);
  const improved = prev === undefined || game.score > prev;
  if (improved) {
    await redis.zAdd(K.board(day), { member: user, score: game.score });
    await redis.expire(K.board(day), TTL_SECONDS);
    await redis.set(K.run(day, user), JSON.stringify(actions));
    await redis.expire(K.run(day, user), TTL_SECONDS);
  }

  // Streak counts the first finished run of each day.
  let streak = await readStreak(user);
  if (prev === undefined) {
    const last = Number((await redis.get(K.lastDay(user))) ?? '0');
    streak = last === day ? streak : last === day - 1 ? streak + 1 : 1;
    await redis.set(K.streak(user), String(streak));
    await redis.set(K.lastDay(user), String(day));
  }

  const [rank, players, top] = await Promise.all([
    rankOf(day, user),
    redis.zCard(K.board(day)),
    readTop(day),
  ]);
  return {
    ok: true as const,
    score: game.score,
    best: improved ? game.score : (prev ?? game.score),
    improved,
    rank: rank ?? players,
    players,
    streak,
    top,
  };
};
