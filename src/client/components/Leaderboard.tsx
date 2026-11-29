import type { LeaderRow } from '../../shared/api';

type Props = { top: LeaderRow[]; me: string; players: number; myRank: number | null };

export const Leaderboard = ({ top, me, players, myRank }: Props) => (
  <section className="hm-panel rounded-2xl p-3" aria-label="Today's leaderboard">
    <div className="mb-1 flex items-baseline justify-between">
      <h2 className="text-base font-bold">Today's leaderboard</h2>
      <span className="text-sm hm-mute">{players} {players === 1 ? 'player' : 'players'}</span>
    </div>
    {top.length === 0 ? (
      <p className="text-sm hm-mute">Nobody has finished yet. Be the first!</p>
    ) : (
      <ol className="text-sm">
        {top.map((r, i) => (
          <li key={r.user} className={`flex items-center gap-2 py-0.5 ${r.user === me ? 'font-bold text-[#ffd35a]' : ''}`}>
            <span className="w-6 text-right hm-mute">{i + 1}</span>
            <span className="flex-1 truncate">u/{r.user}</span>
            <span className="tabular-nums">{r.score.toLocaleString('en-US')}</span>
          </li>
        ))}
      </ol>
    )}
    {myRank !== null && myRank > top.length && (
      <p className="mt-1 text-sm hm-mute">You are #{myRank} of {players}.</p>
    )}
  </section>
);
