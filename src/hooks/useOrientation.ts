import { useState } from 'react';
import type { Orientation } from '../lib/chronology/timeline';
export const ORIENTATION_KEY = 'imperium-chronos:orientation';
export function readOrientation(storage: Pick<Storage, 'getItem'> | undefined, mobile: boolean): Orientation {
  try { const value = storage?.getItem(ORIENTATION_KEY); if (value === 'horizontal' || value === 'vertical') return value; } catch { /* Storage can be unavailable in private browsing. */ }
  return mobile ? 'vertical' : 'horizontal';
}
export function useOrientation() {
  const [orientation, setOrientation] = useState<Orientation>(() => {
    let storage: Storage | undefined;
    try { storage = window.localStorage; } catch { /* use device default */ }
    return readOrientation(storage, window.matchMedia('(max-width: 700px)').matches);
  });
  return [orientation, (value: Orientation) => {
    setOrientation(value);
    try { window.localStorage.setItem(ORIENTATION_KEY, value); } catch { /* In-memory setting remains usable. */ }
  }] as const;
}
