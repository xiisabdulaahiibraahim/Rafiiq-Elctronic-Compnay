import { useCallback, useEffect, useState } from 'react';

/** Loads data once and again on reload(). Old data stays visible while reloading. */
export function useLoad(fetcher) {
  const [state, setState] = useState({ data: null, error: '' });

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, error: '' }));
    try {
      const data = await fetcher();
      setState({ data, error: '' });
    } catch (err) {
      setState((s) => ({ ...s, error: err.message }));
    }
    // Pages are remounted when their address changes, so the first fetcher stays right.
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const setData = useCallback((update) => {
    setState((s) => ({ ...s, data: typeof update === 'function' ? update(s.data) : update }));
  }, []);

  return { ...state, reload, setData };
}
