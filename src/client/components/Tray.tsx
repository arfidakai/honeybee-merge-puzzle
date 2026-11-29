import { EMPTY, type Game } from '../../shared/engine';
import { PieceIcon } from './Piece';

const Slot = ({ label, level, now = false }: { label: string; level: number; now?: boolean }) => (
  <div className={`hm-panel flex items-center gap-2 rounded-2xl px-3 py-1.5 text-sm hm-mute ${now ? '!border-[#ffb020]' : ''}`}>
    <PieceIcon level={level} className="h-10 w-10" />
    <span>{label}</span>
  </div>
);

export const Tray = ({ game, locked, onHold }: { game: Game; locked: boolean; onHold: () => void }) => (
  <div className="flex items-center justify-center gap-2">
    <Slot label="Now" level={game.queue[0] ?? EMPTY} now />
    <Slot label="Next" level={game.queue[1] ?? EMPTY} />
    <button
      onClick={onHold}
      disabled={locked}
      aria-label="Swap current piece with the held piece"
      className="hm-panel flex min-h-11 items-center gap-2 rounded-2xl px-3 py-1.5 text-left text-sm hm-mute disabled:opacity-50"
    >
      <PieceIcon level={game.hold} className="h-10 w-10" />
      <span>
        Hold
        <br />
        <span className="text-xs">tap to swap</span>
      </span>
    </button>
  </div>
);
