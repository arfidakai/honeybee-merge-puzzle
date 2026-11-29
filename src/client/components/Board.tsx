import { CELLS, EMPTY, LEVELS, ROCK, type Game } from '../../shared/engine';
import { cellPosition, hexPoints, HEX } from './hex';
import { Piece } from './Piece';

export type Floaty = { id: number; cell: number; text: string };

type Props = {
  game: Game;
  popped: number[];
  floaty: Floaty | null;
  locked: boolean;
  onPlace: (cell: number) => void;
};

export const Board = ({ game, popped, floaty, locked, onPlace }: Props) => (
  <svg viewBox="-200 -190 400 380" className="hm-board mx-auto block w-full max-w-[440px]" role="grid" aria-label="Honeycomb board">
    {CELLS.map((c, i) => {
      const v = game.board[i] ?? EMPTY;
      const { x, y } = cellPosition(c.q, c.r);
      const playable = v === EMPTY && !locked;
      const label = v === EMPTY ? 'Empty cell' : v === ROCK ? 'Rock' : (LEVELS[v]?.name ?? 'Piece');
      return (
        <g
          key={i}
          transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
          role="gridcell"
          aria-label={label}
          tabIndex={playable ? 0 : -1}
          className={playable ? 'hm-cell' : undefined}
          onClick={() => playable && onPlace(i)}
          onKeyDown={(e) => {
            if (playable && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onPlace(i);
            }
          }}
        >
          <polygon points={hexPoints(HEX - 1.5)} className={v === ROCK ? 'hm-rock' : 'hm-empty'} />
          {v >= 0 && (
            <g key={popped.includes(i) ? `p${game.actions.length}` : 'n'} className={popped.includes(i) ? 'hm-pop' : undefined}>
              <Piece level={v} size={24} />
            </g>
          )}
        </g>
      );
    })}
    {floaty && (() => {
      const c = CELLS[floaty.cell];
      if (!c) return null;
      const { x, y } = cellPosition(c.q, c.r);
      return (
        <text key={floaty.id} className="hm-float" x={x} y={y - 8} textAnchor="middle">
          {floaty.text}
        </text>
      );
    })()}
  </svg>
);
