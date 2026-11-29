import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PieceIcon } from './components/Piece';

// Inline view in the feed. Keep it light: no API calls, no heavy libs.
export const Splash = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
    <div className="flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <PieceIcon key={k} level={k} className="h-9 w-9" />
      ))}
    </div>
    <h1 className="text-3xl font-bold">Honey Bee</h1>
    <p className="max-w-xs text-sm hm-mute">
      One puzzle a day, the same for everyone. Merge 3 or more to reach the Queen.
    </p>
    <button className="hm-btn" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
      {context.username ? `Play, ${context.username}` : "Play today's puzzle"}
    </button>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
