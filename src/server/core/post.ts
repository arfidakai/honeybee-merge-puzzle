import { reddit, redis } from '@devvit/web/server';
import { K, TTL_SECONDS } from './keys';

// Day 1 = launch date (UTC). Change this to your launch day.
const LAUNCH = Date.UTC(2026, 10, 29);
const DAY_MS = 86_400_000;

export const todayNumber = (now = Date.now()): number =>
  Math.max(1, Math.floor((now - LAUNCH) / DAY_MS) + 1);

export const createPost = async () => {
  const day = todayNumber();
  const date = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const post = await reddit.submitCustomPost({
    title: `Honey Bee · Day ${day} · ${date}`,
  });
  await redis.set(K.postDay(post.id), String(day));
  await redis.expire(K.postDay(post.id), TTL_SECONDS * 3);
  return post;
};
