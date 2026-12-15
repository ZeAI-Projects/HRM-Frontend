import { useEffect, useState } from 'react';
import { getErrorMessage } from '../services/ijpApi';

/** Runs `loader({signal})` when `enabled`/`key` change. Used for detail modals, profile, filter options. */
export default function useAsync(loader, key, enabled = true) {
  const [state, setState] = useState({ data: null, loading: enabled, error: '' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    setState({ data: null, loading: true, error: '' });
    loader({ signal: controller.signal })
      .then((data) => setState({ data, loading: false, error: '' }))
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
        setState({ data: null, loading: false, error: getErrorMessage(err) });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, reloadKey]);

  return { ...state, retry: () => setReloadKey((k) => k + 1) };
}
