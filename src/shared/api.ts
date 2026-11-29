// Types shared by client and server.

/** Same day => same puzzle for everyone. */
export const seedForDay = (day: number): number => 20261100 + day;

export type LeaderRow = { user: string; score: number };

export type StateResponse = {
  type: 'state';
  day: number;
  seed: number;
  username: string;
  myBest: number | null;
  myRank: number | null;
  players: number;
  streak: number;
  top: LeaderRow[];
};

export type SubmitRequest = { actions: number[] };

export type SubmitResponse =
  | {
      type: 'submit';
      ok: true;
      score: number; // computed by the server, not trusted from the client
      best: number;
      improved: boolean;
      rank: number;
      players: number;
      streak: number;
      top: LeaderRow[];
    }
  | { type: 'submit'; ok: false; reason: string };

export type ErrorResponse = { status: 'error'; message: string };
