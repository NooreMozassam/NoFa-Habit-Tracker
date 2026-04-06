import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Persists draft form data to sessionStorage so nothing is lost
 * when the browser opens a file picker, the component re-renders,
 * or the user navigates away temporarily.
 *
 * Usage:
 *   const [value, setValue] = useDraft('journal-content-2026-01-01', '');
 *   // works like useState but survives remounts / file-picker reopens
 */
export function useDraft<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void, () => void] {
  const storageKey = `draft:${key}`;

  const [value, setValue] = useState<T>(() => {
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored !== null) return JSON.parse(stored);
    } catch {}
    return initialValue;
  });

  const valueRef = useRef(value);
  valueRef.current = value;

  // Persist to sessionStorage on every change
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(value));
    } catch {}
  }, [storageKey, value]);

  // Clear draft (call after successful save)
  const clearDraft = useCallback(() => {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {}
  }, [storageKey]);

  return [value, setValue, clearDraft];
}

/**
 * Auto-save hook: calls `saveFn` after `delay` ms of inactivity.
 * Returns a trigger function to call on every change.
 */
export function useAutoSave(saveFn: () => void, delay: number = 2000) {
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const saveFnRef = useRef(saveFn);
  saveFnRef.current = saveFn;

  const trigger = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => saveFnRef.current(), delay);
  }, [delay]);

  // Cleanup on unmount - save immediately if pending
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        // Fire save on unmount so nothing is lost
        saveFnRef.current();
      }
    };
  }, []);

  return trigger;
}
