import { useState, useEffect } from 'react';

export type AppMode = 'general' | 'trader';

export function useAppMode() {
  const [mode, setMode] = useState<AppMode>(() => {
    return (localStorage.getItem('app-mode') as AppMode) || 'general';
  });

  useEffect(() => {
    localStorage.setItem('app-mode', mode);
  }, [mode]);

  return { mode, setMode };
}
