import { Hono } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import {
  seedForDay,
  type ErrorResponse,
  type StateResponse,
  type SubmitRequest,
  type SubmitResponse,
} from '../../shared/api';
import { K } from '../core/keys';
import { dayOf, rankOf, readStreak, readTop, submitRun } from '../core/runs';

export const api = new Hono();

const who = async () => (await reddit.getCurrentUsername()) ?? 'anonymous';
const noPost: ErrorResponse = { status: 'error', message: 'postId missing' };

api.get('/state', async (c) => {
  const { postId } = context;
  if (!postId) return c.json<ErrorResponse>(noPost, 400);
  const [day, user] = await Promise.all([dayOf(postId), who()]);
  const [mine, rank, players, streak, top] = await Promise.all([
    redis.zScore(K.board(day), user),
    rankOf(day, user),
    redis.zCard(K.board(day)),
    readStreak(user),
    readTop(day),
  ]);
  return c.json<StateResponse>({
    type: 'state',
    day,
    seed: seedForDay(day),
    username: user,
    myBest: mine ?? null,
    myRank: rank,
    players,
    streak,
    top,
  });
});

api.post('/submit', async (c) => {
  const { postId } = context;
  if (!postId) return c.json<ErrorResponse>(noPost, 400);
  const [day, user] = await Promise.all([dayOf(postId), who()]);
  if (user === 'anonymous')
    return c.json<SubmitResponse>({ type: 'submit', ok: false, reason: 'Log in to save your score' });
  const body = await c.req.json<SubmitRequest>();
  if (!Array.isArray(body.actions) || !body.actions.every((a) => Number.isInteger(a)))
    return c.json<SubmitResponse>({ type: 'submit', ok: false, reason: 'Invalid run' });
  const res = await submitRun(day, user, body.actions);
  if (!res.ok) return c.json<SubmitResponse>({ type: 'submit', ok: false, reason: res.reason });
  return c.json<SubmitResponse>({ type: 'submit', ...res });
});
