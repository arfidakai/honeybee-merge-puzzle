import { Hono } from 'hono';
import { createPost } from '../core/post';

export const scheduler = new Hono();

// A new puzzle post every day (cron is set in devvit.json).
scheduler.post('/daily-post', async (c) => {
  await createPost();
  return c.json({ status: 'ok' });
});
