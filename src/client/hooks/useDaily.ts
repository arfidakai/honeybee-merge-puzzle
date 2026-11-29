import { useCallback, useEffect, useState } from 'react';
import type { StateResponse, SubmitResponse } from '../../shared/api';

export const useDaily = () => {
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    fetch('/api/state')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: StateResponse) => {
        if (alive) setState(data);
      })
      .catch((err: unknown) => {
        if (alive) setError(String(err));
      });
    return () => {
      alive = false;
    };
  }, []);

  const submit = useCallback(async (actions: number[]): Promise<SubmitResponse> => {
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actions }),
      });
      const data: SubmitResponse = await res.json();
      if (data.ok) {
        setState((prev) =>
          prev && {
            ...prev,
            myBest: data.best,
            myRank: data.rank,
            players: data.players,
            streak: data.streak,
            top: data.top,
          }
        );
      }
      return data;
    } catch (err) {
      console.error('Failed to submit run', err);
      return { type: 'submit', ok: false, reason: 'Could not save your score. Check your connection.' };
    }
  }, []);

  return { state, error, submit } as const;
};
