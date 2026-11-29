import { LEVELS, STARS, TARGET, starsFor, topLevel, type Game } from '../../shared/engine';
import type { SubmitResponse } from '../../shared/api';

type Props = {
  game: Game;
  result: SubmitResponse | null;
  practice: boolean;
  canContinue: boolean;
  onAgain: () => void;
  onContinue: () => void;
  onClose: () => void;
};

export const ResultCard = ({ game, result, practice, canContinue, onAgain, onContinue, onClose }: Props) => {
  const stars = starsFor(game.score);
  const chips = [
    `Best combo x${game.bestCombo}`,
    `Biggest: ${LEVELS[topLevel(game)]?.name ?? 'Pollen'}`,
    ...(!practice && result?.ok ? [`Rank #${result.rank} of ${result.players}`, `🔥 Streak ${result.streak} day${result.streak === 1 ? '' : 's'}`] : []),
    ...(!practice && result?.ok && result.improved ? ['New personal best'] : []),
  ];
  return (
    <div className="fixed inset-0 z-10 grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <div className="hm-panel relative w-full max-w-sm rounded-3xl border-2 !border-[#ffb020] p-5 text-center">
        <button
          className="hm-mute absolute right-3 top-2 grid h-8 w-8 place-items-center rounded-full text-2xl hover:bg-[#2e2013]"
          onClick={onClose}
          aria-label="Close results"
        >
          ×
        </button>
        <h2 id="result-title" className="text-2xl font-bold">
          {practice ? 'Practice over!' : game.left <= 0 ? 'Out of drops!' : 'Hive full!'}
        </h2>
        <div className="my-1 text-3xl tracking-[0.25em] text-[#ffd35a]" aria-label={`${stars} of ${STARS.length} stars`}>
          {'★'.repeat(stars)}
          {'☆'.repeat(STARS.length - stars)}
        </div>
        <div className="text-4xl font-bold leading-none">{game.score}</div>
        <p className="mt-1 hm-mute">
          {practice
            ? "Practice score; it won't be submitted."
            : game.score >= TARGET
              ? 'Target reached. Sweet!'
              : `${TARGET - game.score} short of the target. One more try?`}
        </p>
        <div className="my-3 flex flex-wrap justify-center gap-1.5">
          {chips.map((c) => (
            <span key={c} className="rounded-full bg-[#2e2013] px-2.5 py-1 text-sm">
              {c}
            </span>
          ))}
        </div>
        <p className="min-h-5 text-sm hm-mute">
          {!practice && result === null && 'Saving your score…'}
          {!practice && result?.ok === false && result.reason}
          {!practice && result?.ok && !result.improved && 'Your best today is still higher.'}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {canContinue && (
            <button className="hm-btn" onClick={onContinue}>
              {practice ? 'Continue practicing' : 'Keep playing'}
            </button>
          )}
          <button className="hm-pill" onClick={onAgain}>
            Play again
          </button>
        </div>
      </div>
    </div>
  );
};
