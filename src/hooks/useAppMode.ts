import { useSyncExternalStore, useCallback } from 'react';

export type AppMode = 'general' | 'trader';

const listeners = new Set<() => void>();
let currentMode: AppMode = (localStorage.getItem('app-mode') as AppMode) || 'general';

function getSnapshot(): AppMode {
  return currentMode;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setModeGlobal(mode: AppMode) {
  currentMode = mode;
  localStorage.setItem('app-mode', mode);
  listeners.forEach(l => l());
}

export function useAppMode() {
  const mode = useSyncExternalStore(subscribe, getSnapshot);
  const setMode = useCallback((m: AppMode) => setModeGlobal(m), []);
  return { mode, setMode };
}
