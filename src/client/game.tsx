import './index.css';

import { StrictMode, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  apply,
  DROPS,
  EMPTY,
  HOLD,
  isOver,
  LEVELS,
  makeRng,
  newGame,
  STARS,
  TARGET,
  type Game,
} from '../shared/engine';
import type { SubmitResponse } from '../shared/api';
import { useDaily } from './hooks/useDaily';
import { Board, type Floaty } from './components/Board';
import { Tray } from './components/Tray';
import { Ladder } from './components/Ladder';
import { Leaderboard } from './components/Leaderboard';
import { ResultCard } from './components/ResultCard';

const START_TIP = 'Tap an empty cell to place the piece. 3 or more touching = merge!';

export const App = () => {
  const { state, error, submit } = useDaily();
  const seed = state?.seed;
  const fresh = useMemo(() => (seed === undefined ? null : newGame(seed)), [seed]);
  const [run, setRun] = useState<Game | null>(null);
  const [popped, setPopped] = useState<number[]>([]);
  const [floaty, setFloaty] = useState<Floaty | null>(null);
  const [tip, setTip] = useState(START_TIP);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [practice, setPractice] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [help, setHelp] = useState(false);
  const runId = useRef(0);

  const game = run ?? fresh;
  if (error) return <div className="grid min-h-screen place-items-center p-6 text-center hm-mute">Could not load today's puzzle. {error}</div>;
  if (!state || !game) return <div className="grid min-h-screen place-items-center hm-mute">Loading today's hive…</div>;

  const over = isOver(game);

  const finish = async (g: Game) => {
    const id = runId.current;
    setResult(null);
    const res = await submit(g.actions);
    if (id === runId.current) setResult(res);
  };

  const place = (cell: number) => {
    const step = apply(game, cell);
    if (!step) return;
    setRun(step.game);
    setPopped([step.placedAt]);
    setFloaty(
      step.gain > 0
        ? {
            id: step.game.actions.length,
            cell: step.placedAt,
            text: step.combo > 1 ? `Combo x${step.combo}! +${step.gain}` : `+${step.gain}`,
          }
        : null
    );
    setTip(
      step.combo > 1
        ? `Chain of ${step.combo}! Big honey.`
        : step.gain > 0
          ? `Merged into ${LEVELS[step.game.board[step.placedAt] ?? 0]?.name ?? 'honey'}.`
          : `${step.game.left} drops left.`
    );
    if (isOver(step.game)) {
      setShowResult(true);
      if (!practice) void finish(step.game);
    }
  };

  const swapHold = () => {
    const step = apply(game, HOLD);
    if (!step) return;
    setRun(step.game);
    setPopped([]);
    setFloaty(null);
    setTip('Swapped with Hold.');
  };

  const restart = () => {
    runId.current += 1;
    setRun(null);
    setPopped([]);
    setFloaty(null);
    setResult(null);
    setPractice(false);
    setShowResult(false);
    setTip(START_TIP);
  };

  const continuePractice = () => {
    const rng = makeRng(state.seed + game.actions.length);
    const extraDrops = Array.from({ length: DROPS }, () => {
      const value = rng();
      return value < 0.5 ? 0 : value < 0.82 ? 1 : value < 0.96 ? 2 : 3;
    });
    setRun({ ...game, left: DROPS, queue: [...game.queue, ...extraDrops] });
    setPractice(true);
    setShowResult(false);
    setPopped([]);
    setFloaty(null);
    setTip("Practice mode. This score won't be submitted.");
  };

  const closeResult = () => setShowResult(false);
  const max = STARS[STARS.length - 1] ?? TARGET;
  return (
    <div className="mx-auto flex min-h-screen max-w-[520px] flex-col gap-2 px-3.5 pb-8 pt-3">
      <header className="flex items-center justify-between gap-2">
        <button className="hm-pill" onClick={restart} aria-label="Restart">
          ↻ Restart
        </button>
        <h1 className="text-center text-xl font-bold leading-tight">
          Honey Bee
          <small className="block text-sm font-medium hm-mute">Day {state.day}</small>
        </h1>
        <button className="hm-pill" onClick={() => setHelp(true)}>
          Help
        </button>
      </header>

      <div className="flex items-end justify-between">
        <div className="text-3xl font-bold leading-none tabular-nums">
          {game.score} <span className="text-base font-medium hm-mute">/ {TARGET}</span>
        </div>
        <div className="text-sm hm-mute">
          Best today <b className="text-[#fff6e6]">{state.myBest ?? '–'}</b>
        </div>
      </div>

      <div className="relative my-1 h-2.5 rounded-md bg-[#3a2a18]" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(game.score, max)}>
        <div
          className="h-full rounded-md bg-gradient-to-r from-[#ffd35a] via-[#ff9a1f] to-[#ff5d7a] transition-[width] duration-300"
          style={{ width: `${Math.min(100, (game.score / max) * 100)}%` }}
        />
        {STARS.map((s, k) => (
          <i
            key={s}
            className={`absolute -top-[5px] grid h-5 w-5 -translate-x-1/2 place-items-center rounded-full border-2 text-[11px] not-italic ${
              game.score >= s ? 'border-[#ffd35a] bg-[#ffd35a] text-[#3a2208]' : 'border-[#3a2a18] bg-[#1f160d] hm-mute'
            }`}
            style={{ left: `${(s / max) * 100}%` }}
          >
            {k + 1}
          </i>
        ))}
      </div>

      <div className="flex justify-between text-sm hm-mute">
        <span>
          Drops left <b className="text-[#fff6e6]">{game.left}</b> / {DROPS}
        </span>
        <span>
          Best combo <b className="text-[#fff6e6]">{game.bestCombo}</b>
        </span>
      </div>

      <Board game={game} popped={popped} floaty={floaty} locked={over} onPlace={place} />
      <p className="min-h-5 text-center text-sm hm-mute" aria-live="polite">
        {tip}
      </p>
      <Tray game={game} locked={over} onHold={swapHold} />
      <Ladder game={game} />
      <Leaderboard top={state.top} me={state.username} players={state.players} myRank={state.myRank} />

      {over && showResult && (
        <ResultCard
          game={game}
          result={result}
          practice={practice}
          canContinue={game.left <= 0 && game.board.some((cell) => cell === EMPTY)}
          onAgain={restart}
          onContinue={continuePractice}
          onClose={closeResult}
        />
      )}
      {help && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-black/70 p-4">
          <div className="hm-panel w-full max-w-sm rounded-3xl border-2 !border-[#ffb020] p-5">
            <h2 className="mb-2 text-2xl font-bold">How to play</h2>
            <p className="mb-2 hm-mute">Tap an empty cell to place the honey piece.</p>
            <p className="mb-2 hm-mute">3 or more of the same level touching merge into the next level where you placed. Merges can chain into combos!</p>
            <p className="mb-2 hm-mute">Dark cells are rocks. You have {DROPS} drops. Everyone gets the same puzzle today, and your best score counts.</p>
            <p className="mb-3 hm-mute">Hold saves a piece for later. It costs no drop.</p>
            <button className="hm-btn" onClick={() => setHelp(false)}>
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
