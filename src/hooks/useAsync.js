import { useCallback, useEffect, useState } from 'react';

export function useAsync(fn, deps = []) {
  const [s, setS] = useState({ data: null, loading: true, error: null });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => {
    let alive = true;
    setS((x) => ({ ...x, loading: true, error: null }));
    fn().then((data) => alive && setS({ data, loading: false, error: null }))
      .catch((e) => alive && setS({ data: null, loading: false, error: e?.message || 'Something went wrong. Please try again.' }));
    return () => { alive = false; };
  }, deps);
  useEffect(() => run(), [run]);
  return { ...s, reload: run };
}
