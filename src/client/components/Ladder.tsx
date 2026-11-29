import { EMPTY, LEVELS, type Game } from '../../shared/engine';
import { PieceIcon } from './Piece';

export const Ladder = ({ game }: { game: Game }) => {
  const top = Math.max(EMPTY, ...game.board.filter((v) => v >= 0));
  return (
    <div className="hm-panel flex flex-wrap justify-center gap-1 rounded-3xl px-2.5 py-1.5" aria-label="Piece levels">
      {LEVELS.map((l, k) => (
        <PieceIcon key={l.name} level={k} className={`h-7 w-7 ${k > top + 1 ? 'opacity-30' : ''}`} />
      ))}
    </div>
  );
};
