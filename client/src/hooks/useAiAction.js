import { useCallback, useRef, useState } from 'react';
import { getErrorMessage } from '../lib/api.js';

// Runs one async AI call and tracks { loading, error, result }.
// If the user starts another call or discards, an older answer is ignored.
export default function useAiAction(run) {
  const [state, setState] = useState({ loading: false, error: '', result: null });
  const latest = useRef(0);

  const start = useCallback(
    async (...args) => {
      const mine = ++latest.current;
      setState({ loading: true, error: '', result: null });
      try {
        const result = await run(...args);
        if (mine === latest.current) setState({ loading: false, error: '', result });
      } catch (err) {
        // Server/network errors go through getErrorMessage; our own Errors use their message
        const message = err.response || err.request ? getErrorMessage(err) : err.message || getErrorMessage(err);
        if (mine === latest.current) setState({ loading: false, error: message, result: null });
      }
    },
    [run]
  );

  const clear = useCallback(() => {
    latest.current += 1;
    setState({ loading: false, error: '', result: null });
  }, []);

  return { ...state, start, clear };
}