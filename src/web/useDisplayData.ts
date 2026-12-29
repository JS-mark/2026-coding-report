import { useEffect, useState } from 'react';
import { validateDisplay, type DisplayData } from '../shared/data';

export type DataState = { status: 'loading' } | { status: 'ready'; data: DisplayData } | { status: 'error'; message: string };

/** 网页唯一数据入口：读取同源静态投影 public/display-data.json（无外部请求）。 */
export function useDisplayData(): DataState {
  const [state, setState] = useState<DataState>({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}display-data.json`, { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((raw) => {
        const errs = validateDisplay(raw);
        if (errs.length) throw new Error(errs.join('；'));
        if (alive) setState({ status: 'ready', data: raw as DisplayData });
      })
      .catch((e: unknown) => {
        if (alive) setState({ status: 'error', message: e instanceof Error ? e.message : String(e) });
      });
    return () => {
      alive = false;
    };
  }, []);
  return state;
}