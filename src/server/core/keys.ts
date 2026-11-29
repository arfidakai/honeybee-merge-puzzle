// All Redis keys in one place, so the data model is easy to read.
export const K = {
  postDay: (postId: string) => `hm:post:${postId}:day`,
  board: (day: number) => `hm:day:${day}:board`, // sorted set: user -> best score
  run: (day: number, user: string) => `hm:day:${day}:run:${user}`, // best run's actions (for ghost later)
  streak: (user: string) => `hm:user:${user}:streak`,
  lastDay: (user: string) => `hm:user:${user}:last-day`,
};

export const TTL_SECONDS = 10 * 24 * 60 * 60;
